import Phaser from 'phaser';
import { REGIONS } from '../../data/regions';
import { soundManager } from '../../audio/SoundManager';
import {
  MapNPC,
  MapProp,
  RegionDefinition,
  RegionId,
  TimeOfDay,
  WardrobeSelection,
  WeatherType,
} from '../../types/game';
import {
  generateAllPixelAssets,
  generatePlayerTextures,
  getPropTextureKey,
  TILE_H,
  TILE_W,
} from '../assets/PixelArtGenerator';

export interface InteractionTarget {
  kind: 'npc' | 'prop';
  id: string;
  label: string;
  npc?: MapNPC;
  prop?: MapProp;
}

export interface WorldCallbacks {
  onInteract: (target: InteractionTarget) => void;
  onNearbyChanged: (target: InteractionTarget | null) => void;
  onPlayerMove: (tx: number, ty: number) => void;
  onPortalEnter: (targetRegion: RegionId, spawn: { tx: number; ty: number }, requiresFlag?: string) => void;
}

export class WorldScene extends Phaser.Scene {
  private callbacks!: WorldCallbacks;
  private region!: RegionDefinition;
  private currentRegionId: RegionId = 'frostfall_village';

  private worldContainer!: Phaser.GameObjects.Container;
  private tileGroup!: Phaser.GameObjects.Group;
  private entityGroup!: Phaser.GameObjects.Group;
  private glowGroup!: Phaser.GameObjects.Group;

  private playerSprite!: Phaser.GameObjects.Sprite;
  private lumiCompanion!: Phaser.GameObjects.Sprite;
  private lumiGlow!: Phaser.GameObjects.Image;
  private highlightGraphics!: Phaser.GameObjects.Graphics;

  private playerTx = 9;
  private playerTy = 12;
  private playerDir: 'down' | 'up' | 'left' | 'right' = 'down';
  private walkTimer = 0;
  private stepFrame = 0;
  private stepSoundCooldown = 0;
  private iceVelX = 0;
  private iceVelY = 0;

  private clickTarget: { tx: number; ty: number } | null = null;
  private virtualInput = { dx: 0, dy: 0 };
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
  };

  private npcs: { data: MapNPC; sprite: Phaser.GameObjects.Sprite; baseTx: number; baseTy: number }[] = [];
  private props: { data: MapProp; sprite: Phaser.GameObjects.Sprite }[] = [];

  private openedChests = new Set<string>();
  private collectedKeepsakes = new Set<string>();
  private everlightRestored = false;
  private inputLocked = false;

  private timeOfDay: TimeOfDay = 'dusk';
  private weather: WeatherType = 'snow';
  private ambientOverlay!: Phaser.GameObjects.Rectangle;
  private auroraGraphics!: Phaser.GameObjects.Graphics;
  private snowflakes: { x: number; y: number; r: number; speed: number; drift: number }[] = [];
  private snowGraphics!: Phaser.GameObjects.Graphics;

  private nearbyTarget: InteractionTarget | null = null;
  private initialWardrobe!: WardrobeSelection;
  private portalCooldown = 0;
  private positionSyncTimer = 0;
  private isSceneReady = false;

  constructor(
    callbacks: WorldCallbacks,
    initialRegion: RegionId,
    initialTile: { tx: number; ty: number },
    wardrobe: WardrobeSelection,
    openedChests: string[],
    collectedKeepsakes: string[],
    everlightRestored: boolean,
    timeOfDay: TimeOfDay,
    weather: WeatherType
  ) {
    super('WorldScene');
    this.callbacks = callbacks;
    this.currentRegionId = initialRegion;
    this.playerTx = initialTile.tx;
    this.playerTy = initialTile.ty;
    this.initialWardrobe = wardrobe;
    this.openedChests = new Set(openedChests);
    this.collectedKeepsakes = new Set(collectedKeepsakes);
    this.everlightRestored = everlightRestored;
    this.timeOfDay = timeOfDay;
    this.weather = weather;
  }

  public create() {
    generateAllPixelAssets(this, this.initialWardrobe);

    this.cameras.main.setBackgroundColor('#0c0f24');
    this.cameras.main.setZoom(1.55);

    this.worldContainer = this.add.container(0, 0);
    this.tileGroup = this.add.group();
    this.entityGroup = this.add.group();
    this.glowGroup = this.add.group();

    this.highlightGraphics = this.add.graphics();
    this.highlightGraphics.setDepth(50);

    // Ambient overlay (fixed to camera)
    this.ambientOverlay = this.add
      .rectangle(0, 0, 3000, 2000, 0x101336, 0.18)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(9000);

    this.auroraGraphics = this.add.graphics().setScrollFactor(0).setDepth(8990);
    this.snowGraphics = this.add.graphics().setScrollFactor(0).setDepth(9010);
    this.initSnowflakes();

    if (this.input.keyboard) {
      this.keys = {
        W: this.input.keyboard.addKey('W'),
        A: this.input.keyboard.addKey('A'),
        S: this.input.keyboard.addKey('S'),
        D: this.input.keyboard.addKey('D'),
        UP: this.input.keyboard.addKey('UP'),
        DOWN: this.input.keyboard.addKey('DOWN'),
        LEFT: this.input.keyboard.addKey('LEFT'),
        RIGHT: this.input.keyboard.addKey('RIGHT'),
        E: this.input.keyboard.addKey('E'),
        SPACE: this.input.keyboard.addKey('SPACE'),
      };

      this.keys.E.on('down', () => this.triggerNearbyInteract());
      this.keys.SPACE.on('down', () => this.triggerNearbyInteract());
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.inputLocked) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const { tx, ty } = this.screenToTile(worldPt.x, worldPt.y);

      // Check if user clicked near an NPC or interactive prop
      const clickedTarget = this.findTargetAt(tx, ty, 1.35);
      if (clickedTarget) {
        const dist = Phaser.Math.Distance.Between(
          this.playerTx,
          this.playerTy,
          clickedTarget.kind === 'npc' ? clickedTarget.npc!.tx : clickedTarget.prop!.tx,
          clickedTarget.kind === 'npc' ? clickedTarget.npc!.ty : clickedTarget.prop!.ty
        );
        if (dist <= 2.1) {
          this.callbacks.onInteract(clickedTarget);
          return;
        }
      }

      if (tx >= 0 && ty >= 0 && tx < this.region.width && ty < this.region.height) {
        this.clickTarget = { tx, ty };
      }
    });

    this.isSceneReady = true;
    this.loadRegion(this.currentRegionId, { tx: this.playerTx, ty: this.playerTy });
  }

  private initSnowflakes() {
    this.snowflakes = Array.from({ length: 110 }, () => ({
      x: Phaser.Math.Between(-800, 800),
      y: Phaser.Math.Between(-500, 500),
      r: Phaser.Math.FloatBetween(1.2, 2.8),
      speed: Phaser.Math.FloatBetween(24, 58),
      drift: Phaser.Math.FloatBetween(-18, 18),
    }));
  }

  public tileToScreen(tx: number, ty: number) {
    return {
      x: (tx - ty) * (TILE_W / 2),
      y: (tx + ty) * (TILE_H / 2),
    };
  }

  public screenToTile(sx: number, sy: number) {
    const adjustedY = sy - TILE_H / 2;
    const tx = (sx / (TILE_W / 2) + adjustedY / (TILE_H / 2)) / 2;
    const ty = (adjustedY / (TILE_H / 2) - sx / (TILE_W / 2)) / 2;
    return { tx, ty };
  }

  public loadRegion(regionId: RegionId, spawn?: { tx: number; ty: number }) {
    this.currentRegionId = regionId;
    this.region = REGIONS[regionId];
    this.clickTarget = null;
    this.iceVelX = 0;
    this.iceVelY = 0;
    this.portalCooldown = 0.8;

    const targetSpawn = spawn || this.region.spawn;
    this.playerTx = targetSpawn.tx;
    this.playerTy = targetSpawn.ty;

    if (!this.isSceneReady) return;

    this.tileGroup.clear(true, true);
    this.entityGroup.clear(true, true);
    this.glowGroup.clear(true, true);
    this.npcs = [];
    this.props = [];

    // Draw isometric floor tiles
    for (let y = 0; y < this.region.height; y++) {
      for (let x = 0; x < this.region.width; x++) {
        const t = this.region.tiles[y][x];
        const { x: sx, y: sy } = this.tileToScreen(x, y);
        const tileImg = this.add.image(sx, sy + TILE_H / 2, `tile_${t}`).setOrigin(0.5, 0.35);
        tileImg.setDepth((x + y) * 10 - 500);
        this.tileGroup.add(tileImg);
      }
    }

    // Draw Props
    for (const prop of this.region.props) {
      if (prop.interactType === 'chest' && this.openedChests.has(prop.id)) {
        continue;
      }
      if (prop.interactType === 'collectible' && this.collectedKeepsakes.has(prop.id)) {
        continue;
      }
      const { x: sx, y: sy } = this.tileToScreen(prop.tx, prop.ty);
      const texKey = getPropTextureKey(prop.type, this.everlightRestored);
      const sprite = this.add.sprite(sx, sy + TILE_H * 0.65, texKey).setOrigin(0.5, 0.88);
      sprite.setDepth((prop.tx + prop.ty) * 100 + 2);
      this.entityGroup.add(sprite);
      this.props.push({ data: prop, sprite });

      // Warm glows for lamps, tree, hearth, mushrooms
      if (
        prop.type === 'lamp' ||
        prop.type === 'hearth_fire' ||
        prop.type === 'everlight_tree' ||
        prop.type.startsWith('mushroom_') ||
        prop.type === 'star_dial' ||
        prop.type === 'keepsake_sparkle'
      ) {
        const glow = this.add
          .image(sx, sy - 4, 'fx_warm_glow')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(8900)
          .setScale(prop.type === 'everlight_tree' ? (this.everlightRestored ? 3.1 : 1.3) : 1.05)
          .setAlpha(prop.type === 'everlight_tree' && !this.everlightRestored ? 0.35 : 0.72);
        this.glowGroup.add(glow);
      }
    }

    // Draw NPCs
    for (const npc of this.region.npcs) {
      const { x: sx, y: sy } = this.tileToScreen(npc.tx, npc.ty);
      const sprite = this.add.sprite(sx, sy + TILE_H * 0.6, npc.spriteKey).setOrigin(0.5, 0.88);
      sprite.setDepth((npc.tx + npc.ty) * 100 + 5);
      this.entityGroup.add(sprite);
      this.npcs.push({ data: npc, sprite, baseTx: npc.tx, baseTy: npc.ty });
    }

    // Create Player
    const { x: px, y: py } = this.tileToScreen(this.playerTx, this.playerTy);
    this.playerSprite = this.add
      .sprite(px, py + TILE_H * 0.6, `player_${this.playerDir}_0`)
      .setOrigin(0.5, 0.88);
    this.playerSprite.setDepth((this.playerTx + this.playerTy) * 100 + 6);
    this.entityGroup.add(this.playerSprite);

    // Floating Companion Lumi
    this.lumiGlow = this.add
      .image(px - 18, py - 12, 'fx_warm_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.75)
      .setAlpha(0.75)
      .setDepth(8901);
    this.lumiCompanion = this.add
      .sprite(px - 18, py - 12, 'npc_lumi')
      .setScale(0.75)
      .setDepth((this.playerTx + this.playerTy) * 100 + 7);
    this.entityGroup.add(this.lumiCompanion);
    this.glowGroup.add(this.lumiGlow);

    this.cameras.main.startFollow(this.playerSprite, true, 0.12, 0.12);
    this.applyAtmosphere();
  }

  public updateWardrobe(wardrobe: WardrobeSelection) {
    this.initialWardrobe = wardrobe;
    if (!this.isSceneReady || !this.scene?.isActive() || !this.textures) {
      return;
    }
    generatePlayerTextures(this, wardrobe);
    if (this.playerSprite) {
      this.playerSprite.setTexture(`player_${this.playerDir}_${this.stepFrame}`);
    }
  }

  public syncWorldFlags(
    openedChests: string[],
    collectedKeepsakes: string[],
    everlightRestored: boolean,
    timeOfDay: TimeOfDay,
    weather: WeatherType
  ) {
    const prevRestored = this.everlightRestored;
    this.openedChests = new Set(openedChests);
    this.collectedKeepsakes = new Set(collectedKeepsakes);
    this.everlightRestored = everlightRestored;
    this.timeOfDay = timeOfDay;
    this.weather = weather;

    if (!this.isSceneReady) return;

    // Hide newly opened chests or collected keepsakes
    this.props = this.props.filter((p) => {
      if (p.data.interactType === 'chest' && this.openedChests.has(p.data.id)) {
        p.sprite.destroy();
        return false;
      }
      if (p.data.interactType === 'collectible' && this.collectedKeepsakes.has(p.data.id)) {
        p.sprite.destroy();
        return false;
      }
      if (p.data.type === 'everlight_tree' && prevRestored !== everlightRestored) {
        p.sprite.setTexture(getPropTextureKey('everlight_tree', everlightRestored));
      }
      return true;
    });

    this.applyAtmosphere();
  }

  public setInputLocked(locked: boolean) {
    this.inputLocked = locked;
    if (locked) {
      this.clickTarget = null;
      this.virtualInput = { dx: 0, dy: 0 };
    }
  }

  public setVirtualInput(dx: number, dy: number) {
    this.virtualInput = { dx, dy };
  }

  public triggerNearbyInteract() {
    if (this.inputLocked || !this.nearbyTarget) return;
    this.callbacks.onInteract(this.nearbyTarget);
  }

  private applyAtmosphere() {
    if (!this.ambientOverlay) return;
    let color = 0x101336;
    let alpha = 0.16;
    if (this.timeOfDay === 'dawn') {
      color = 0x4b2a4d;
      alpha = 0.14;
    } else if (this.timeOfDay === 'day') {
      color = 0x20325c;
      alpha = 0.04;
    } else if (this.timeOfDay === 'dusk') {
      color = 0x211947;
      alpha = 0.22;
    } else if (this.timeOfDay === 'night') {
      color = 0x090c26;
      alpha = 0.42;
    }
    if (this.currentRegionId === 'old_workshop') {
      color = 0x2b1716;
      alpha = 0.12;
    }
    this.ambientOverlay.setFillStyle(color, alpha);
  }

  private isTileWalkable(tx: number, ty: number): boolean {
    const ix = Math.round(tx);
    const iy = Math.round(ty);
    if (ix < 0 || iy < 0 || ix >= this.region.width || iy >= this.region.height) return false;
    const tile = this.region.tiles[iy][ix];
    if (tile === 'water') {
      // Allow walking on fishing pier prop
      const onPier = this.props.some(
        (p) => p.data.type === 'fishing_pier' && Math.abs(tx - p.data.tx) < 0.9 && Math.abs(ty - p.data.ty) < 0.9
      );
      if (!onPier) return false;
    }

    for (const p of this.props) {
      if (!p.data.solid) continue;
      const isBuilding =
        p.data.type === 'bakery' ||
        p.data.type === 'keepers_hall' ||
        p.data.type === 'inn' ||
        p.data.type === 'observatory' ||
        p.data.type === 'workshop_building' ||
        p.data.type === 'woodland_cottage' ||
        p.data.type === 'fishing_hut';
      const radius = isBuilding ? 0.82 : 0.46;
      if (Math.abs(tx - p.data.tx) < radius && Math.abs(ty - p.data.ty) < radius) {
        return false;
      }
    }

    for (const n of this.npcs) {
      if (Math.abs(tx - n.data.tx) < 0.42 && Math.abs(ty - n.data.ty) < 0.42) {
        return false;
      }
    }

    return true;
  }

  private findTargetAt(tx: number, ty: number, maxDist: number): InteractionTarget | null {
    let best: InteractionTarget | null = null;
    let bestDist = maxDist;

    for (const n of this.npcs) {
      const d = Phaser.Math.Distance.Between(tx, ty, n.data.tx, n.data.ty);
      if (d < bestDist) {
        bestDist = d;
        best = {
          kind: 'npc',
          id: n.data.id,
          label: `Talk to ${n.data.name}`,
          npc: n.data,
        };
      }
    }

    for (const p of this.props) {
      if (!p.data.interactType) continue;
      const d = Phaser.Math.Distance.Between(tx, ty, p.data.tx, p.data.ty);
      const threshold =
        p.data.type === 'bakery' || p.data.type === 'inn' || p.data.type === 'everlight_tree'
          ? maxDist + 0.55
          : maxDist;
      if (d < threshold && d < bestDist) {
        bestDist = d;
        best = {
          kind: 'prop',
          id: p.data.id,
          label: p.data.label || 'Inspect',
          prop: p.data,
        };
      }
    }

    return best;
  }

  public update(time: number, delta: number) {
    const dt = Math.min(delta / 1000, 0.05);

    this.updateWeatherAndAurora(time, dt);
    this.animateEntities(time);

    if (this.portalCooldown > 0) {
      this.portalCooldown -= dt;
    }

    if (!this.inputLocked && this.keys) {
      this.handleMovement(dt);
    }

    this.updateNearbyHighlight();
  }

  private handleMovement(dt: number) {
    let sxMove = this.virtualInput.dx;
    let syMove = this.virtualInput.dy;

    if (this.keys.A.isDown || this.keys.LEFT.isDown) sxMove -= 1;
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) sxMove += 1;
    if (this.keys.W.isDown || this.keys.UP.isDown) syMove -= 1;
    if (this.keys.S.isDown || this.keys.DOWN.isDown) syMove += 1;

    if (sxMove !== 0 || syMove !== 0) {
      this.clickTarget = null;
      const len = Math.hypot(sxMove, syMove);
      sxMove /= len;
      syMove /= len;
    } else if (this.clickTarget) {
      const curS = this.tileToScreen(this.playerTx, this.playerTy);
      const tarS = this.tileToScreen(this.clickTarget.tx, this.clickTarget.ty);
      const dx = tarS.x - curS.x;
      const dy = tarS.y - curS.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        this.clickTarget = null;
      } else {
        sxMove = dx / dist;
        syMove = dy / dist;
      }
    }

    // Check current tile for ice skating glide
    const curIx = Phaser.Math.Clamp(Math.round(this.playerTx), 0, this.region.width - 1);
    const curIy = Phaser.Math.Clamp(Math.round(this.playerTy), 0, this.region.height - 1);
    const onIce = this.region.tiles[curIy][curIx] === 'ice';

    if (onIce) {
      this.iceVelX = Phaser.Math.Linear(this.iceVelX, sxMove, 0.08);
      this.iceVelY = Phaser.Math.Linear(this.iceVelY, syMove, 0.08);
    } else {
      this.iceVelX = sxMove;
      this.iceVelY = syMove;
    }

    const moveMag = Math.hypot(this.iceVelX, this.iceVelY);
    if (moveMag > 0.05) {
      // Determine facing direction
      if (Math.abs(this.iceVelX) > Math.abs(this.iceVelY)) {
        this.playerDir = this.iceVelX < 0 ? 'left' : 'right';
      } else {
        this.playerDir = this.iceVelY < 0 ? 'up' : 'down';
      }

      // Convert screen velocity into isometric tile delta
      const speedPx = (onIce ? 165 : 132) * dt;
      const dScreenX = this.iceVelX * speedPx;
      const dScreenY = this.iceVelY * speedPx * 0.68;

      const dTx = (dScreenX / (TILE_W / 2) + dScreenY / (TILE_H / 2)) / 2;
      const dTy = (dScreenY / (TILE_H / 2) - dScreenX / (TILE_W / 2)) / 2;

      const nextTx = this.playerTx + dTx;
      const nextTy = this.playerTy + dTy;

      if (this.isTileWalkable(nextTx, nextTy)) {
        this.playerTx = nextTx;
        this.playerTy = nextTy;
      } else if (this.isTileWalkable(nextTx, this.playerTy)) {
        this.playerTx = nextTx;
      } else if (this.isTileWalkable(this.playerTx, nextTy)) {
        this.playerTy = nextTy;
      } else {
        this.clickTarget = null;
      }

      // Walk animation
      this.walkTimer += dt;
      if (this.walkTimer > 0.14) {
        this.walkTimer = 0;
        this.stepFrame = this.stepFrame === 1 ? 2 : 1;
      }

      this.stepSoundCooldown -= dt;
      if (this.stepSoundCooldown <= 0 && !onIce) {
        this.stepSoundCooldown = 0.32;
        soundManager.play('step');
      }
    } else {
      this.stepFrame = 0;
    }

    const pos = this.tileToScreen(this.playerTx, this.playerTy);
    this.playerSprite.setPosition(pos.x, pos.y + TILE_H * 0.6);
    this.playerSprite.setTexture(`player_${this.playerDir}_${this.stepFrame}`);
    this.playerSprite.setDepth((this.playerTx + this.playerTy) * 100 + 6);

    // Sync tile position back to React periodically
    this.positionSyncTimer += dt;
    if (this.positionSyncTimer > 0.5) {
      this.positionSyncTimer = 0;
      this.callbacks.onPlayerMove(Math.round(this.playerTx), Math.round(this.playerTy));
    }

    // Check portal triggers automatically when stepping directly on a portal arch
    if (this.portalCooldown <= 0) {
      for (const p of this.props) {
        if (p.data.interactType === 'portal' && p.data.targetRegion && p.data.targetSpawn) {
          const dist = Phaser.Math.Distance.Between(this.playerTx, this.playerTy, p.data.tx, p.data.ty);
          if (dist < 0.72) {
            this.portalCooldown = 1.2;
            this.callbacks.onPortalEnter(p.data.targetRegion, p.data.targetSpawn, p.data.requiresFlag);
            break;
          }
        }
      }
    }
  }

  private updateNearbyHighlight() {
    const target = this.findTargetAt(this.playerTx, this.playerTy, 1.8);
    if (target?.id !== this.nearbyTarget?.id) {
      this.nearbyTarget = target;
      this.callbacks.onNearbyChanged(target);
    }

    this.highlightGraphics.clear();
    if (target) {
      const tx = target.kind === 'npc' ? target.npc!.tx : target.prop!.tx;
      const ty = target.kind === 'npc' ? target.npc!.ty : target.prop!.ty;
      const { x, y } = this.tileToScreen(tx, ty);
      this.highlightGraphics.lineStyle(2, 0xf4b966, 0.9);
      this.highlightGraphics.beginPath();
      this.highlightGraphics.moveTo(x, y);
      this.highlightGraphics.lineTo(x + TILE_W / 2, y + TILE_H / 2);
      this.highlightGraphics.lineTo(x, y + TILE_H);
      this.highlightGraphics.lineTo(x - TILE_W / 2, y + TILE_H / 2);
      this.highlightGraphics.closePath();
      this.highlightGraphics.strokePath();
    }
  }

  private animateEntities(time: number) {
    // Companion Lumi gently orbits behind player
    if (this.lumiCompanion && this.playerSprite) {
      const targetX = this.playerSprite.x - 20;
      const targetY = this.playerSprite.y - 28 + Math.sin(time * 0.004) * 5;
      this.lumiCompanion.x = Phaser.Math.Linear(this.lumiCompanion.x, targetX, 0.07);
      this.lumiCompanion.y = Phaser.Math.Linear(this.lumiCompanion.y, targetY, 0.07);
      this.lumiCompanion.setDepth(this.playerSprite.depth + 2);
      this.lumiGlow.setPosition(this.lumiCompanion.x, this.lumiCompanion.y);
    }

    // Gentle float for Lumi NPC & sparkles
    for (const n of this.npcs) {
      if (n.data.id === 'lumi' || n.data.id === 'sylvan') {
        const base = this.tileToScreen(n.baseTx, n.baseTy);
        n.sprite.y = base.y + TILE_H * 0.6 + Math.sin(time * 0.0035) * 4;
      }
    }
    for (const p of this.props) {
      if (p.data.type === 'keepsake_sparkle') {
        const base = this.tileToScreen(p.data.tx, p.data.ty);
        p.sprite.y = base.y + TILE_H * 0.65 + Math.sin(time * 0.005 + p.data.tx) * 3;
      }
    }
  }

  private updateWeatherAndAurora(time: number, dt: number) {
    this.auroraGraphics.clear();
    if (this.weather === 'aurora' || (this.timeOfDay === 'night' && this.everlightRestored)) {
      const w = this.scale.width;
      for (let i = 0; i < 3; i++) {
        this.auroraGraphics.fillStyle(i === 0 ? 0x34d399 : i === 1 ? 0x818cf8 : 0xf472b6, 0.075);
        this.auroraGraphics.beginPath();
        const baseY = 60 + i * 28;
        this.auroraGraphics.moveTo(0, baseY);
        for (let x = 0; x <= w; x += 60) {
          const wave = Math.sin(x * 0.008 + time * 0.001 + i) * 24;
          this.auroraGraphics.lineTo(x, baseY + wave);
        }
        this.auroraGraphics.lineTo(w, 0);
        this.auroraGraphics.lineTo(0, 0);
        this.auroraGraphics.closePath();
        this.auroraGraphics.fillPath();
      }
    }

    this.snowGraphics.clear();
    if (this.weather === 'clear') return;

    const w = this.scale.width;
    const h = this.scale.height;
    const speedMult = this.weather === 'flurry' ? 1.85 : 1.0;

    this.snowGraphics.fillStyle(0xeef0ff, this.weather === 'flurry' ? 0.85 : 0.65);
    for (const s of this.snowflakes) {
      s.y += s.speed * speedMult * dt;
      s.x += (s.drift * speedMult + Math.sin(time * 0.001 + s.y * 0.02) * 12) * dt;
      if (s.y > h) {
        s.y = -10;
        s.x = Phaser.Math.Between(0, w);
      }
      if (s.x < 0) s.x = w;
      if (s.x > w) s.x = 0;
      this.snowGraphics.fillCircle(s.x, s.y, s.r);
    }
  }
}
