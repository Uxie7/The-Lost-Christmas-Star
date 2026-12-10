import Phaser from 'phaser';
import { REGIONS } from '../../data/regions';
import { soundManager } from '../../audio/SoundManager';
import {
  MapNPC,
  MapProp,
  RegionDefinition,
  RegionId,
  TileType,
  TimeOfDay,
  WardrobeSelection,
  WeatherType,
} from '../../types/game';
import {
  generateAllPixelAssets,
  generatePlayerTextures,
  getPropTextureKey,
  TILE_DEPTH,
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
  private targetMarkerSprite!: Phaser.GameObjects.Sprite;
  private targetMarkerGlow!: Phaser.GameObjects.Image;
  private everlightCrownStar: Phaser.GameObjects.Sprite | null = null;
  private everlightGlow: Phaser.GameObjects.Image | null = null;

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

  public preload() {
    const spriteFiles: Record<string, string> = {
      // Seamless 64x32 Isometric Tiles
      real_tile_snow_plain: '/assets/sprites/tile_snow_plain.png',
      real_tile_snow: '/assets/sprites/tile_snow.png',
      real_tile_snow_tracks: '/assets/sprites/tile_snow_tracks.png',
      real_tile_snow_pebbles: '/assets/sprites/tile_snow_pebbles.png',
      real_tile_snowmoss: '/assets/sprites/tile_snowmoss.png',
      real_tile_cobble: '/assets/sprites/tile_cobble.png',
      real_tile_cobble_alt: '/assets/sprites/tile_cobble_alt.png',
      real_tile_cobble_path: '/assets/sprites/tile_cobble_path.png',
      real_tile_wood: '/assets/sprites/tile_wood.png',
      real_tile_ice: '/assets/sprites/tile_ice.png',
      real_tile_water: '/assets/sprites/tile_water.png',
      real_tile_dark: '/assets/sprites/tile_dark.png',
      real_tile_moss: '/assets/sprites/tile_moss.png',
      real_tile_sand: '/assets/sprites/tile_sand.png',

      // Illustrated Village Buildings & Market Stalls
      real_bld_bakery: '/assets/sprites/bld_bakery.png',
      real_bld_keepers_hall: '/assets/sprites/bld_keepers_hall.png',
      real_bld_inn: '/assets/sprites/bld_inn.png',
      real_bld_cottage_west: '/assets/sprites/bld_cottage_west.png',
      real_bld_cottage_east: '/assets/sprites/bld_cottage_east.png',
      real_bld_cottage_south: '/assets/sprites/bld_cottage_south.png',
      real_bld_cottage_north: '/assets/sprites/bld_cottage_north.png',
      real_pine_grove: '/assets/sprites/prop_pine_grove.png',
      real_market_red: '/assets/sprites/prop_market_red.png',
      real_market_green: '/assets/sprites/prop_market_green.png',

      // Illustrated Trees, Lamps, Props & Decorations
      real_xmas_tree: '/assets/sprites/prop_xmas_tree.png',
      real_tree_1: '/assets/sprites/tree_1.png',
      real_tree_2: '/assets/sprites/tree_2.png',
      real_tree_3: '/assets/sprites/tree_3.png',
      real_tree_4: '/assets/sprites/tree_4.png',
      real_lamp: '/assets/sprites/prop_lamp.png',
      real_bench: '/assets/sprites/prop_bench.png',
      real_fence: '/assets/sprites/prop_fence.png',
      real_fence_2: '/assets/sprites/prop_fence_2.png',
      real_picket_fence: '/assets/sprites/prop_picket_fence.png',
      real_stone_wall: '/assets/sprites/prop_stone_wall.png',
      real_well: '/assets/sprites/prop_well.png',
      real_log_stack: '/assets/sprites/prop_log_stack.png',
      real_barrel: '/assets/sprites/prop_barrel.png',
      real_crates: '/assets/sprites/prop_crates.png',
      real_sack: '/assets/sprites/prop_sack.png',
      real_wagon: '/assets/sprites/prop_wagon.png',
      real_bush: '/assets/sprites/prop_bush.png',
      real_holly_bush: '/assets/sprites/prop_holly_bush.png',
      real_rocks: '/assets/sprites/prop_rocks.png',
      real_stump: '/assets/sprites/prop_stump.png',
      real_snow_pile: '/assets/sprites/prop_snow_pile.png',
      real_signpost: '/assets/sprites/prop_signpost.png',
      real_bridge: '/assets/sprites/prop_bridge.png',
      real_chest: '/assets/sprites/prop_chest.png',
      real_mailbox: '/assets/sprites/prop_mailbox.png',
      real_gift_red: '/assets/sprites/prop_gift_red.png',
      real_gift_green: '/assets/sprites/prop_gift_green.png',
      real_snowman: '/assets/sprites/prop_snowman.png',
      real_portal: '/assets/sprites/fx_portal.png',
      real_fire: '/assets/sprites/fx_fire.png',
      real_star: '/assets/sprites/fx_star.png',
      real_spark: '/assets/sprites/fx_spark.png',
      real_snowflake: '/assets/sprites/fx_snowflake.png',

      // NPCs & Creatures
      real_npc_rowan: '/assets/sprites/npc_rowan.png',
      real_npc_mara: '/assets/sprites/npc_mara.png',
      real_npc_lumi: '/assets/sprites/npc_lumi.png',
      real_npc_niv: '/assets/sprites/npc_niv.png',
      real_npc_pippin: '/assets/sprites/creature_penguin.png',
      real_npc_snowy: '/assets/sprites/creature_snowman.png',
      real_npc_deer: '/assets/sprites/creature_deer.png',
      real_npc_bunny: '/assets/sprites/creature_bunny.png',

      // Player 4-Dir & 6-Frame Walk Sprites
      real_player_down: '/assets/sprites/player_dir_down.png',
      real_player_left: '/assets/sprites/player_dir_left.png',
      real_player_right: '/assets/sprites/player_dir_right.png',
      real_player_up: '/assets/sprites/player_dir_up.png',
      real_player_walk_0: '/assets/sprites/player_walk_0.png',
      real_player_walk_1: '/assets/sprites/player_walk_1.png',
      real_player_walk_2: '/assets/sprites/player_walk_2.png',
      real_player_walk_3: '/assets/sprites/player_walk_3.png',
      real_player_walk_4: '/assets/sprites/player_walk_4.png',
      real_player_walk_5: '/assets/sprites/player_walk_5.png',
      real_player_walk_left_0: '/assets/sprites/player_walk_left_0.png',
      real_player_walk_left_1: '/assets/sprites/player_walk_left_1.png',
      real_player_walk_left_2: '/assets/sprites/player_walk_left_2.png',
      real_player_walk_left_3: '/assets/sprites/player_walk_left_3.png',
      real_player_walk_left_4: '/assets/sprites/player_walk_left_4.png',
      real_player_walk_left_5: '/assets/sprites/player_walk_left_5.png',
    };

    Object.entries(spriteFiles).forEach(([key, url]) => {
      this.load.image(key, url);
    });
  }

  public create() {
    generateAllPixelAssets(this, this.initialWardrobe);

    this.cameras.main.setBackgroundColor('#0c0f24');
    this.cameras.main.setZoom(1.22);

    this.worldContainer = this.add.container(0, 0);
    this.tileGroup = this.add.group();
    this.entityGroup = this.add.group();
    this.glowGroup = this.add.group();

    // Pixel-art target marker (replaces geometric diamond polygon)
    this.targetMarkerGlow = this.add
      .image(0, 0, 'fx_warm_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.85)
      .setAlpha(0.75)
      .setDepth(8950)
      .setVisible(false);
    const markerTex = this.textures.exists('real_spark') ? 'real_spark' : 'npc_lumi';
    this.targetMarkerSprite = this.add
      .sprite(0, 0, markerTex)
      .setScale(markerTex === 'real_spark' ? 0.42 : 0.7)
      .setDepth(8960)
      .setVisible(false);

    // Ambient overlay (fixed to camera)
    this.ambientOverlay = this.add
      .rectangle(0, 0, 3000, 2000, 0x101336, 0.14)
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
        if (dist <= 2.55) {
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
    if (this.everlightCrownStar) {
      this.everlightCrownStar.destroy();
      this.everlightCrownStar = null;
    }
    this.everlightGlow = null;

    // Draw isometric floor tiles using seamless 64x32 diamond tiles
    const diamondTileKeys = new Set<string>([
      'real_tile_snow_plain',
      'real_tile_snow',
      'real_tile_snow_tracks',
      'real_tile_snow_pebbles',
      'real_tile_snowmoss',
      'real_tile_cobble',
      'real_tile_cobble_alt',
      'real_tile_cobble_path',
      'real_tile_wood',
      'real_tile_ice',
      'real_tile_water',
    ]);

    const resolveTileTexture = (t: TileType, x: number, y: number): string | null => {
      const h = (x * 73856093) ^ (y * 19349663);
      const roll = Math.abs(h) % 100;
      if (t === 'snow') {
        if (roll < 76) return 'real_tile_snow_plain';
        if (roll < 86) return 'real_tile_snow';
        if (roll < 94) return 'real_tile_snow_tracks';
        return 'real_tile_snow_pebbles';
      }
      if (t === 'cobble') {
        return roll < 65 ? 'real_tile_cobble' : 'real_tile_cobble_alt';
      }
      if (t === 'dark_snow') return 'real_tile_snowmoss';
      if (t === 'wood_path') return 'real_tile_wood';
      if (t === 'ice') return 'real_tile_ice';
      if (t === 'water') return 'real_tile_water';
      if (t === 'forest_moss') return 'real_tile_moss';
      if (t === 'stone_bridge') return 'real_tile_dark';
      if (t === 'workshop_floor') return 'real_tile_sand';
      return null;
    };

    for (let y = 0; y < this.region.height; y++) {
      for (let x = 0; x < this.region.width; x++) {
        const t = this.region.tiles[y][x];
        const { x: sx, y: sy } = this.tileToScreen(x, y);
        const realKey = resolveTileTexture(t, x, y);
        const useReal = realKey !== null && this.textures.exists(realKey);
        const isDiamond = realKey !== null && diamondTileKeys.has(realKey);

        const tileImg = this.add.image(sx, sy + TILE_H / 2, useReal ? realKey! : `tile_${t}`);
        if (useReal && isDiamond) {
          tileImg.setOrigin(0.5, 0.5);
          tileImg.setDisplaySize(TILE_W + 1, TILE_H + 1);
        } else if (useReal) {
          tileImg.setOrigin(0.5, 0.35);
          tileImg.setDisplaySize(TILE_W + 2, TILE_H + TILE_DEPTH + 4);
        } else {
          tileImg.setOrigin(0.5, 0.35);
        }
        tileImg.setDepth((x + y) * 10 - 500);
        this.tileGroup.add(tileImg);
      }
    }

    // Draw Props using illustrated pixel-art sprites scaled consistently for 64x32 tiles
    const realPropMap: Partial<Record<string, { key: string; scale: number; originY?: number }>> = {
      bakery: { key: 'real_bld_bakery', scale: 0.92, originY: 0.85 },
      keepers_hall: { key: 'real_bld_keepers_hall', scale: 0.94, originY: 0.84 },
      inn: { key: 'real_bld_inn', scale: 0.86, originY: 0.84 },
      cottage_west: { key: 'real_bld_cottage_west', scale: 0.86, originY: 0.84 },
      cottage_east: { key: 'real_bld_cottage_east', scale: 0.88, originY: 0.84 },
      cottage_south: { key: 'real_bld_cottage_south', scale: 0.90, originY: 0.84 },
      cottage_north: { key: 'real_bld_cottage_north', scale: 0.88, originY: 0.84 },
      pine_grove: { key: 'real_pine_grove', scale: 0.92, originY: 0.86 },
      market_red: { key: 'real_market_red', scale: 0.88, originY: 0.88 },
      market_green: { key: 'real_market_green', scale: 0.88, originY: 0.88 },
      everlight_tree: { key: 'real_xmas_tree', scale: 1.08, originY: 0.88 },
      pine_snow: { key: 'real_tree_1', scale: 1.12, originY: 0.88 },
      pine_lights: { key: 'real_tree_2', scale: 1.08, originY: 0.88 },
      pine_enchanted: { key: 'real_tree_3', scale: 1.08, originY: 0.88 },
      lamp: { key: 'real_lamp', scale: 0.92, originY: 0.90 },
      bench: { key: 'real_bench', scale: 0.84, originY: 0.88 },
      fence: { key: 'real_fence', scale: 0.90, originY: 0.88 },
      fence_2: { key: 'real_fence_2', scale: 0.90, originY: 0.88 },
      picket_fence: { key: 'real_picket_fence', scale: 0.90, originY: 0.88 },
      stone_wall: { key: 'real_stone_wall', scale: 0.88, originY: 0.88 },
      well: { key: 'real_well', scale: 0.90, originY: 0.86 },
      log_stack: { key: 'real_log_stack', scale: 0.84, originY: 0.88 },
      barrel: { key: 'real_barrel', scale: 0.90, originY: 0.88 },
      crates: { key: 'real_crates', scale: 0.88, originY: 0.88 },
      sack: { key: 'real_sack', scale: 0.85, originY: 0.88 },
      wagon: { key: 'real_wagon', scale: 0.92, originY: 0.86 },
      bush: { key: 'real_bush', scale: 0.88, originY: 0.88 },
      holly_bush: { key: 'real_holly_bush', scale: 0.90, originY: 0.88 },
      rocks: { key: 'real_rocks', scale: 0.86, originY: 0.88 },
      stump: { key: 'real_stump', scale: 0.85, originY: 0.88 },
      snow_pile: { key: 'real_snow_pile', scale: 0.88, originY: 0.88 },
      signpost: { key: 'real_signpost', scale: 0.88, originY: 0.90 },
      bridge: { key: 'real_bridge', scale: 0.94, originY: 0.72 },
      chest: { key: 'real_chest', scale: 0.90, originY: 0.88 },
      mailbox: { key: 'real_mailbox', scale: 0.78, originY: 0.90 },
      gift_pile: { key: 'real_gift_red', scale: 0.88, originY: 0.88 },
      gift_green: { key: 'real_gift_green', scale: 0.84, originY: 0.88 },
      snowman: { key: 'real_snowman', scale: 0.88, originY: 0.88 },
      portal_arch: { key: 'real_portal', scale: 0.74, originY: 0.65 },
      fox_burrow: { key: 'real_portal', scale: 0.64, originY: 0.65 },
      hearth_fire: { key: 'real_fire', scale: 0.82, originY: 0.88 },
      keepsake_sparkle: { key: 'real_star', scale: 0.62, originY: 0.78 },
    };

    for (const prop of this.region.props) {
      if (prop.interactType === 'chest' && this.openedChests.has(prop.id)) {
        continue;
      }
      if (prop.interactType === 'collectible' && this.collectedKeepsakes.has(prop.id)) {
        continue;
      }
      const { x: sx, y: sy } = this.tileToScreen(prop.tx, prop.ty);
      const realCfg = realPropMap[prop.type];
      const useReal = realCfg && this.textures.exists(realCfg.key);
      const texKey = useReal ? realCfg.key : getPropTextureKey(prop.type, this.everlightRestored);
      const sprite = this.add
        .sprite(sx, sy + TILE_H * 0.62, texKey)
        .setOrigin(0.5, realCfg?.originY ?? 0.88);
      if (useReal) {
        sprite.setScale(realCfg.scale);
      }
      const depthBias = prop.type === 'bridge' || prop.type === 'portal_arch' ? -4 : 2;
      sprite.setDepth((prop.tx + prop.ty) * 100 + depthBias);
      this.entityGroup.add(sprite);
      this.props.push({ data: prop, sprite });

      // Crown star & radiant glow on Everlight Tree
      if (prop.type === 'everlight_tree') {
        const starKey = this.textures.exists('real_star') ? 'real_star' : 'prop_keepsake_sparkle';
        this.everlightCrownStar = this.add
          .sprite(sx, sy - 92, starKey)
          .setScale(0.62)
          .setDepth((prop.tx + prop.ty) * 100 + 25)
          .setVisible(this.everlightRestored);
        this.entityGroup.add(this.everlightCrownStar);
      }

      // Warm cozy twilight glows for lamps, trees, buildings, hearths, portals
      if (
        prop.type === 'lamp' ||
        prop.type === 'hearth_fire' ||
        prop.type === 'everlight_tree' ||
        prop.type === 'bakery' ||
        prop.type === 'inn' ||
        prop.type === 'keepers_hall' ||
        prop.type === 'pine_lights' ||
        prop.type.startsWith('mushroom_') ||
        prop.type === 'star_dial' ||
        prop.type === 'keepsake_sparkle' ||
        prop.type === 'portal_arch'
      ) {
        const glowScale =
          prop.type === 'everlight_tree'
            ? this.everlightRestored
              ? 3.4
              : 1.45
            : prop.type === 'bakery' || prop.type === 'inn' || prop.type === 'keepers_hall'
              ? 1.7
              : prop.type === 'portal_arch'
                ? 1.15
                : 1.05;
        const glowAlpha =
          prop.type === 'everlight_tree'
            ? this.everlightRestored
              ? 0.85
              : 0.42
            : prop.type === 'bakery' || prop.type === 'inn' || prop.type === 'keepers_hall'
              ? 0.42
              : 0.68;
        const glowY = prop.type === 'lamp' ? sy - 14 : prop.type === 'everlight_tree' ? sy - 24 : sy - 4;
        const glow = this.add
          .image(sx, glowY, 'fx_warm_glow')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(8900)
          .setScale(glowScale)
          .setAlpha(glowAlpha);
        this.glowGroup.add(glow);
        if (prop.type === 'everlight_tree') {
          this.everlightGlow = glow;
        }
      }
    }

    // Draw NPCs using extracted character sprites where available
    const realNpcMap: Record<string, { key: string; scale: number }> = {
      npc_rowan: { key: 'real_npc_rowan', scale: 0.66 },
      npc_mara: { key: 'real_npc_mara', scale: 0.62 },
      npc_lumi: { key: 'real_npc_lumi', scale: 0.52 },
      npc_niv: { key: 'real_npc_niv', scale: 0.54 },
      npc_pippin: { key: 'real_npc_pippin', scale: 0.68 },
      npc_snowy: { key: 'real_npc_snowy', scale: 0.64 },
      npc_deer: { key: 'real_npc_deer', scale: 0.70 },
    };

    for (const npc of this.region.npcs) {
      const { x: sx, y: sy } = this.tileToScreen(npc.tx, npc.ty);
      const cfg = realNpcMap[npc.spriteKey];
      const useReal = cfg && this.textures.exists(cfg.key);
      const sprite = this.add
        .sprite(sx, sy + TILE_H * 0.6, useReal ? cfg.key : npc.spriteKey)
        .setOrigin(0.5, 0.88);
      if (useReal) sprite.setScale(cfg.scale);
      sprite.setDepth((npc.tx + npc.ty) * 100 + 5);
      this.entityGroup.add(sprite);
      this.npcs.push({ data: npc, sprite, baseTx: npc.tx, baseTy: npc.ty });
    }

    // Create Player
    const { x: px, y: py } = this.tileToScreen(this.playerTx, this.playerTy);
    this.playerSprite = this.add
      .sprite(px, py + TILE_H * 0.6, this.getPlayerTextureKey())
      .setOrigin(0.5, 0.88);
    this.applyPlayerScale();
    this.playerSprite.setDepth((this.playerTx + this.playerTy) * 100 + 6);
    this.entityGroup.add(this.playerSprite);

    // Floating Companion Lumi
    const lumiTex = this.textures.exists('real_npc_lumi') ? 'real_npc_lumi' : 'npc_lumi';
    this.lumiGlow = this.add
      .image(px - 20, py - 16, 'fx_warm_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.75)
      .setAlpha(0.75)
      .setDepth(8901);
    this.lumiCompanion = this.add
      .sprite(px - 20, py - 16, lumiTex)
      .setScale(lumiTex === 'real_npc_lumi' ? 0.44 : 0.75)
      .setDepth((this.playerTx + this.playerTy) * 100 + 7);
    this.entityGroup.add(this.lumiCompanion);
    this.glowGroup.add(this.lumiGlow);

    this.cameras.main.startFollow(this.playerSprite, true, 0.12, 0.12);
    this.applyAtmosphere();
  }

  private isDefaultOutfit(): boolean {
    const w = this.initialWardrobe;
    return (
      w.hat === 'hat_festive' &&
      w.coat === 'coat_crimson' &&
      w.scarf === 'scarf_red' &&
      w.boots === 'boots_oak'
    );
  }

  private getPlayerTextureKey(): string {
    const prefix = this.isDefaultOutfit() ? 'real_' : 'custom_';
    if (this.textures.exists(`${prefix}player_${this.playerDir}`)) {
      if (this.stepFrame > 0) {
        if (this.playerDir === 'left') {
          const walkLeftKey = `${prefix}player_walk_left_${(this.stepFrame - 1) % 6}`;
          if (this.textures.exists(walkLeftKey)) return walkLeftKey;
        } else if (this.playerDir === 'right' || this.playerDir === 'down') {
          const walkKey = `${prefix}player_walk_${(this.stepFrame - 1) % 6}`;
          if (this.textures.exists(walkKey)) return walkKey;
        }
      }
      return `${prefix}player_${this.playerDir}`;
    }
    return `player_${this.playerDir}_${this.stepFrame % 3}`;
  }

  private applyPlayerScale() {
    if (!this.playerSprite) return;
    const texKey = this.playerSprite.texture.key;
    const isHiRes = texKey.startsWith('real_') || texKey.startsWith('custom_');
    this.playerSprite.setScale(isHiRes ? 0.82 : 1.0);
  }

  public updateWardrobe(wardrobe: WardrobeSelection) {
    this.initialWardrobe = wardrobe;
    if (!this.isSceneReady || !this.scene?.isActive() || !this.textures) {
      return;
    }
    generatePlayerTextures(this, wardrobe);
    if (this.playerSprite) {
      this.playerSprite.setTexture(this.getPlayerTextureKey());
      this.applyPlayerScale();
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
        if (this.everlightCrownStar) {
          this.everlightCrownStar.setVisible(everlightRestored);
        }
        if (this.everlightGlow) {
          this.everlightGlow.setScale(everlightRestored ? 3.4 : 1.45);
          this.everlightGlow.setAlpha(everlightRestored ? 0.85 : 0.42);
        }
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
        p.data.type === 'cottage_west' ||
        p.data.type === 'cottage_east' ||
        p.data.type === 'cottage_south' ||
        p.data.type === 'cottage_north' ||
        p.data.type === 'pine_grove' ||
        p.data.type === 'observatory' ||
        p.data.type === 'workshop_building' ||
        p.data.type === 'woodland_cottage' ||
        p.data.type === 'fishing_hut';
      const radius = isBuilding ? 0.96 : 0.46;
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
      const isBuildingOrTree =
        p.data.type === 'bakery' ||
        p.data.type === 'inn' ||
        p.data.type === 'keepers_hall' ||
        p.data.type === 'everlight_tree';
      const threshold = isBuildingOrTree ? maxDist + 0.75 : maxDist;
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

      // Smooth 6-frame Walk animation
      this.walkTimer += dt;
      if (this.walkTimer > 0.105) {
        this.walkTimer = 0;
        this.stepFrame = this.stepFrame >= 6 ? 1 : this.stepFrame + 1;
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
    const upStepBob = this.stepFrame > 0 && this.playerDir === 'up' ? (this.stepFrame % 2 === 0 ? -1.5 : 0) : 0;
    this.playerSprite.setPosition(pos.x, pos.y + TILE_H * 0.6 + upStepBob);
    this.playerSprite.setTexture(this.getPlayerTextureKey());
    this.applyPlayerScale();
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
    const target = this.findTargetAt(this.playerTx, this.playerTy, 1.9);
    if (target?.id !== this.nearbyTarget?.id) {
      this.nearbyTarget = target;
      this.callbacks.onNearbyChanged(target);
    }

    if (target) {
      const tx = target.kind === 'npc' ? target.npc!.tx : target.prop!.tx;
      const ty = target.kind === 'npc' ? target.npc!.ty : target.prop!.ty;
      const { x, y } = this.tileToScreen(tx, ty);
      const bob = Math.sin(this.time.now * 0.006) * 3;
      const isTall =
        target.kind === 'prop' &&
        (target.prop?.type === 'bakery' ||
          target.prop?.type === 'inn' ||
          target.prop?.type === 'keepers_hall' ||
          target.prop?.type === 'everlight_tree');
      const markerY = isTall ? y - 62 + bob : y - 34 + bob;
      this.targetMarkerSprite.setPosition(x, markerY).setVisible(true);
      this.targetMarkerGlow.setPosition(x, y + TILE_H * 0.35).setVisible(true);
    } else {
      this.targetMarkerSprite.setVisible(false);
      this.targetMarkerGlow.setVisible(false);
    }
  }

  private animateEntities(time: number) {
    // Companion Lumi gently orbits behind player
    if (this.lumiCompanion && this.playerSprite) {
      const targetX = this.playerSprite.x - 22;
      const targetY = this.playerSprite.y - 34 + Math.sin(time * 0.004) * 5;
      this.lumiCompanion.x = Phaser.Math.Linear(this.lumiCompanion.x, targetX, 0.07);
      this.lumiCompanion.y = Phaser.Math.Linear(this.lumiCompanion.y, targetY, 0.07);
      this.lumiCompanion.setDepth(this.playerSprite.depth + 2);
      this.lumiGlow.setPosition(this.lumiCompanion.x, this.lumiCompanion.y);
    }

    // Everlight Crown Star gentle shimmer when restored
    if (this.everlightCrownStar && this.everlightCrownStar.visible) {
      const pulse = 0.6 + Math.sin(time * 0.005) * 0.08;
      this.everlightCrownStar.setScale(pulse);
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
        p.sprite.y = base.y + TILE_H * 0.62 + Math.sin(time * 0.005 + p.data.tx) * 3;
      } else if (p.data.type === 'portal_arch') {
        const pulse = 0.72 + Math.sin(time * 0.004 + p.data.tx) * 0.04;
        p.sprite.setScale(pulse);
      }
    }
  }

  private updateWeatherAndAurora(time: number, dt: number) {
    this.auroraGraphics.clear();
    if (this.weather === 'aurora' || (this.timeOfDay === 'night' && this.everlightRestored)) {
      const w = this.scale.width;
      for (let i = 0; i < 3; i++) {
        this.auroraGraphics.fillStyle(i === 0 ? 0x34d399 : i === 1 ? 0x818cf8 : 0xf472b6, 0.06);
        const baseY = 48 + i * 24;
        for (let x = 0; x < w; x += 24) {
          const wave = Math.round(Math.sin(x * 0.008 + time * 0.001 + i) * 18);
          this.auroraGraphics.fillRect(x, 0, 24, baseY + wave);
        }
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
      const pxSize = Math.max(2, Math.round(s.r));
      this.snowGraphics.fillRect(Math.round(s.x), Math.round(s.y), pxSize, pxSize);
    }
  }
}
