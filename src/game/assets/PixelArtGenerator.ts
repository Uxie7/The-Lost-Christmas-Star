import Phaser from 'phaser';
import { WARDROBE_ITEMS } from '../../data/items';
import { PropType, TileType, WardrobeSelection } from '../../types/game';

export const TILE_W = 64;
export const TILE_H = 32;
export const TILE_DEPTH = 14;

const REAL_PORTRAIT_PATHS: Record<string, string> = {
  player: '/assets/sprites/ui_portrait_player.png',
  elder_rowan: '/assets/sprites/npc_rowan.png',
  mara: '/assets/sprites/npc_mara.png',
  lumi: '/assets/sprites/npc_lumi.png',
  niv: '/assets/sprites/npc_niv.png',
  pippin: '/assets/sprites/creature_penguin.png',
  snowy: '/assets/sprites/creature_snowman.png',
  alder_deer: '/assets/sprites/creature_deer.png',
};

export function getCharacterPortraitSrc(speakerId: string, wardrobe?: WardrobeSelection): string {
  return REAL_PORTRAIT_PATHS[speakerId] || renderPortraitDataUrl(speakerId, wardrobe);
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function registerCanvas(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement) {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  scene.textures.addCanvas(key, canvas);
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function drawIsoTileCanvas(
  topColor: string,
  highlightColor: string,
  leftSide: string,
  rightSide: string,
  pattern?: (ctx: CanvasRenderingContext2D) => void
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(TILE_W, TILE_H + TILE_DEPTH);
  const hw = TILE_W / 2;
  const hh = TILE_H / 2;

  // Top diamond
  ctx.beginPath();
  ctx.moveTo(hw, 0);
  ctx.lineTo(TILE_W, hh);
  ctx.lineTo(hw, TILE_H);
  ctx.lineTo(0, hh);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();

  // Left extruded edge
  ctx.beginPath();
  ctx.moveTo(0, hh);
  ctx.lineTo(hw, TILE_H);
  ctx.lineTo(hw, TILE_H + TILE_DEPTH);
  ctx.lineTo(0, hh + TILE_DEPTH);
  ctx.closePath();
  ctx.fillStyle = leftSide;
  ctx.fill();

  // Right extruded edge
  ctx.beginPath();
  ctx.moveTo(TILE_W, hh);
  ctx.lineTo(hw, TILE_H);
  ctx.lineTo(hw, TILE_H + TILE_DEPTH);
  ctx.lineTo(TILE_W, hh + TILE_DEPTH);
  ctx.closePath();
  ctx.fillStyle = rightSide;
  ctx.fill();

  // Top edge rim highlight
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(1, hh);
  ctx.lineTo(hw, 1);
  ctx.lineTo(TILE_W - 1, hh);
  ctx.stroke();

  // Crisp pixel outline
  ctx.strokeStyle = '#181933';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, hh);
  ctx.lineTo(hw, TILE_H);
  ctx.lineTo(TILE_W, hh);
  ctx.stroke();

  if (pattern) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(hw, 0);
    ctx.lineTo(TILE_W, hh);
    ctx.lineTo(hw, TILE_H);
    ctx.lineTo(0, hh);
    ctx.closePath();
    ctx.clip();
    pattern(ctx);
    ctx.restore();
  }

  return c;
}

function generateTiles(scene: Phaser.Scene) {
  const tileSpecs: Record<TileType, () => HTMLCanvasElement> = {
    snow: () =>
      drawIsoTileCanvas('#dde2f8', '#ffffff', '#7e86b8', '#5c6394', (ctx) => {
        px(ctx, 20, 10, 4, 2, '#eef2ff');
        px(ctx, 38, 16, 6, 2, '#c5cbe8');
        px(ctx, 28, 22, 4, 2, '#eef2ff');
      }),
    dark_snow: () =>
      drawIsoTileCanvas('#b8c0e6', '#dce2ff', '#5d6596', '#434975', (ctx) => {
        px(ctx, 18, 12, 6, 2, '#9ba4d4');
        px(ctx, 40, 18, 5, 2, '#d5dcfa');
      }),
    cobble: () =>
      drawIsoTileCanvas('#5c5f8a', '#8c8fb8', '#3c3e61', '#282a45', (ctx) => {
        const stones = [
          [24, 8, 8, 4, '#6e72a1'],
          [34, 10, 7, 4, '#4f527a'],
          [16, 14, 9, 4, '#797dad'],
          [28, 15, 8, 4, '#656996'],
          [40, 15, 8, 4, '#51547d'],
          [22, 21, 10, 4, '#7276a6'],
          [34, 21, 7, 4, '#4d5078'],
        ] as const;
        stones.forEach(([x, y, w, h, col]) => {
          px(ctx, x, y, w, h, col);
          px(ctx, x, y, w, 1, '#9ca0cc');
        });
      }),
    wood_path: () =>
      drawIsoTileCanvas('#7d4f38', '#a86e4f', '#4f3021', '#382015', (ctx) => {
        for (let i = 12; i < 52; i += 8) {
          px(ctx, i, 8, 1, 18, '#4a2c1e');
          px(ctx, i + 2, 10, 4, 2, '#996246');
        }
        px(ctx, 16, 12, 8, 2, '#d9e0f7');
        px(ctx, 42, 19, 6, 2, '#d9e0f7');
      }),
    ice: () =>
      drawIsoTileCanvas('#88d4f7', '#e0f7ff', '#4895c7', '#2f6d99', (ctx) => {
        px(ctx, 18, 11, 14, 2, '#d6f4ff');
        px(ctx, 22, 13, 8, 1, '#ffffff');
        px(ctx, 34, 20, 12, 2, '#69bce8');
      }),
    water: () =>
      drawIsoTileCanvas('#1d4b82', '#3c77b8', '#123159', '#0c2240', (ctx) => {
        px(ctx, 18, 12, 10, 2, '#4ea0e0');
        px(ctx, 34, 18, 12, 2, '#2d68ab');
        px(ctx, 24, 22, 8, 1, '#7fc8f8');
      }),
    forest_moss: () =>
      drawIsoTileCanvas('#2b5c4d', '#47856f', '#1a3b31', '#112922', (ctx) => {
        px(ctx, 22, 11, 5, 3, '#3b7864');
        px(ctx, 36, 16, 6, 3, '#224a3e');
        px(ctx, 28, 21, 5, 2, '#5ca388');
        px(ctx, 16, 16, 3, 2, '#c8d6f0');
      }),
    workshop_floor: () =>
      drawIsoTileCanvas('#6b4232', '#945d47', '#45281d', '#2e1a12', (ctx) => {
        for (let y = 6; y < 28; y += 5) {
          px(ctx, 8, y, 48, 1, '#4f2f22');
        }
        px(ctx, 26, 14, 10, 4, '#875440');
      }),
    stone_bridge: () =>
      drawIsoTileCanvas('#867996', '#b5a8c9', '#534963', '#3b3247', (ctx) => {
        px(ctx, 14, 10, 36, 2, '#9d8fb0');
        px(ctx, 14, 20, 36, 2, '#6c607d');
        px(ctx, 24, 13, 14, 5, '#786b8a');
      }),
    glow_tile: () =>
      drawIsoTileCanvas('#4c4e82', '#ffe3a8', '#30325c', '#212242', (ctx) => {
        px(ctx, 28, 12, 8, 8, '#f4b966');
        px(ctx, 30, 14, 4, 4, '#fff4cc');
        px(ctx, 20, 14, 4, 3, '#979be0');
        px(ctx, 40, 14, 4, 3, '#979be0');
      }),
  };

  (Object.keys(tileSpecs) as TileType[]).forEach((t) => {
    registerCanvas(scene, `tile_${t}`, tileSpecs[t]());
  });
}

function drawRoofHouse(
  w: number,
  h: number,
  wallMain: string,
  wallShade: string,
  roofMain: string,
  snowTrim: string,
  windowGlow: string,
  extra?: (ctx: CanvasRenderingContext2D) => void
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const cx = Math.floor(w / 2);

  // Drop shadow
  ctx.fillStyle = 'rgba(13, 16, 36, 0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, h - 10, w * 0.42, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Isometric walls (left & right faces)
  const baseBottom = h - 12;
  const wallH = Math.floor(h * 0.36);

  // Left wall
  ctx.fillStyle = wallMain;
  ctx.beginPath();
  ctx.moveTo(cx, baseBottom);
  ctx.lineTo(14, baseBottom - 20);
  ctx.lineTo(14, baseBottom - 20 - wallH);
  ctx.lineTo(cx, baseBottom - wallH);
  ctx.closePath();
  ctx.fill();

  // Right wall
  ctx.fillStyle = wallShade;
  ctx.beginPath();
  ctx.moveTo(cx, baseBottom);
  ctx.lineTo(w - 14, baseBottom - 20);
  ctx.lineTo(w - 14, baseBottom - 20 - wallH);
  ctx.lineTo(cx, baseBottom - wallH);
  ctx.closePath();
  ctx.fill();

  // Outlines
  ctx.strokeStyle = '#19182e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, baseBottom);
  ctx.lineTo(14, baseBottom - 20);
  ctx.lineTo(14, baseBottom - 20 - wallH);
  ctx.moveTo(cx, baseBottom);
  ctx.lineTo(w - 14, baseBottom - 20);
  ctx.lineTo(w - 14, baseBottom - 20 - wallH);
  ctx.stroke();

  // Pitched Snowy Roof
  const roofPeakY = 14;
  ctx.fillStyle = roofMain;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeakY);
  ctx.lineTo(8, baseBottom - 18 - wallH);
  ctx.lineTo(cx, baseBottom - wallH + 4);
  ctx.lineTo(w - 8, baseBottom - 18 - wallH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Thick Snow blanket on roof
  ctx.fillStyle = snowTrim;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeakY);
  ctx.lineTo(10, baseBottom - 22 - wallH);
  ctx.lineTo(cx, baseBottom - wallH - 4);
  ctx.lineTo(w - 10, baseBottom - 22 - wallH);
  ctx.closePath();
  ctx.fill();

  // Door & glowing windows
  px(ctx, cx - 18, baseBottom - 28, 11, 18, '#4a281d');
  px(ctx, cx - 16, baseBottom - 26, 7, 15, '#6b3b2b');
  px(ctx, cx - 11, baseBottom - 18, 2, 2, '#f4b966');

  // Windows
  px(ctx, cx + 10, baseBottom - 36, 12, 13, '#2c1e38');
  px(ctx, cx + 12, baseBottom - 34, 8, 9, windowGlow);
  px(ctx, cx + 15, baseBottom - 34, 2, 9, '#4a281d');
  px(ctx, cx + 12, baseBottom - 30, 8, 2, '#4a281d');

  px(ctx, 24, baseBottom - 40, 11, 12, '#2c1e38');
  px(ctx, 26, baseBottom - 38, 7, 8, windowGlow);

  // Festive garland & wreath
  px(ctx, cx - 16, baseBottom - 32, 7, 6, '#1e5c42');
  px(ctx, cx - 14, baseBottom - 30, 3, 2, '#d93848');

  if (extra) extra(ctx);
  return c;
}

function generateProps(scene: Phaser.Scene) {
  // Buildings
  registerCanvas(
    scene,
    'prop_bakery',
    drawRoofHouse(120, 108, '#b86b4b', '#8b4a3a', '#6b2737', '#eef0ff', '#ffe3a8', (ctx) => {
      // Striped red & cream bakery awning
      for (let i = 0; i < 6; i++) {
        px(ctx, 22 + i * 6, 70 + i * 2, 4, 8, i % 2 === 0 ? '#d93848' : '#fef3c7');
      }
      // Chimney
      px(ctx, 78, 12, 12, 22, '#6e4741');
      px(ctx, 76, 10, 16, 4, '#eef0ff');
    })
  );

  registerCanvas(
    scene,
    'prop_keepers_hall',
    drawRoofHouse(124, 122, '#626694', '#454870', '#31355c', '#dde2f8', '#f4b966', (ctx) => {
      // Clocktower spire
      px(ctx, 50, 4, 24, 34, '#525682');
      px(ctx, 48, 2, 28, 8, '#eef0ff');
      px(ctx, 57, 14, 10, 10, '#fef3c7');
      px(ctx, 61, 16, 2, 5, '#19182e');
      px(ctx, 61, 19, 4, 2, '#19182e');
    })
  );

  registerCanvas(
    scene,
    'prop_inn',
    drawRoofHouse(124, 112, '#996045', '#704230', '#2b4d42', '#eef0ff', '#ffd180', (ctx) => {
      px(ctx, 84, 14, 12, 20, '#593b36');
      // Hanging lantern sign
      px(ctx, 30, 62, 10, 2, '#19182e');
      px(ctx, 32, 64, 6, 7, '#f4b966');
    })
  );

  registerCanvas(
    scene,
    'prop_woodland_cottage',
    drawRoofHouse(112, 102, '#6d574b', '#4d3c34', '#265c4b', '#d5e6f7', '#7dd3fc')
  );

  registerCanvas(
    scene,
    'prop_fishing_hut',
    drawRoofHouse(108, 98, '#66758f', '#485469', '#314e70', '#eef0ff', '#fde68a')
  );

  registerCanvas(
    scene,
    'prop_observatory',
    (() => {
      const [c, ctx] = makeCanvas(116, 124);
      ctx.fillStyle = 'rgba(13, 16, 36, 0.4)';
      ctx.beginPath();
      ctx.ellipse(58, 112, 42, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      // Stone cylindrical tower
      px(ctx, 30, 42, 56, 68, '#535887');
      px(ctx, 58, 42, 28, 68, '#3b3f66');
      // Dome
      ctx.fillStyle = '#2d325a';
      ctx.beginPath();
      ctx.arc(58, 44, 30, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#dde2f8';
      ctx.beginPath();
      ctx.arc(54, 42, 24, Math.PI * 1.08, Math.PI * 1.85);
      ctx.fill();
      // Brass telescope poking out
      px(ctx, 74, 22, 24, 6, '#f4b966');
      px(ctx, 94, 20, 6, 10, '#fde68a');
      // Glowing arched door
      px(ctx, 48, 82, 18, 28, '#2d1c16');
      px(ctx, 52, 60, 12, 12, '#fde047');
      return c;
    })()
  );

  registerCanvas(
    scene,
    'prop_workshop_building',
    drawRoofHouse(126, 118, '#96473d', '#6e3029', '#1e4d3b', '#eef0ff', '#fbbf24', (ctx) => {
      // Gear emblem above door
      px(ctx, 56, 46, 14, 14, '#f4b966');
      px(ctx, 59, 49, 8, 8, '#78350f');
      px(ctx, 88, 12, 14, 24, '#59332d');
    })
  );

  // Market stalls
  const makeStall = (stripe1: string, stripe2: string) => {
    const [c, ctx] = makeCanvas(76, 72);
    px(ctx, 14, 52, 48, 14, '#6b3e26');
    px(ctx, 18, 56, 40, 8, '#4a2818');
    px(ctx, 16, 28, 4, 26, '#4a2818');
    px(ctx, 56, 28, 4, 26, '#4a2818');
    for (let i = 0; i < 8; i++) {
      px(ctx, 10 + i * 7, 16, 7, 14, i % 2 === 0 ? stripe1 : stripe2);
    }
    px(ctx, 10, 14, 56, 4, '#eef0ff');
    // Wares on counter
    px(ctx, 24, 46, 8, 6, '#f4b966');
    px(ctx, 36, 46, 7, 6, '#34d399');
    px(ctx, 46, 45, 7, 7, '#e11d48');
    return c;
  };
  registerCanvas(scene, 'prop_market_red', makeStall('#b8323e', '#eef0ff'));
  registerCanvas(scene, 'prop_market_green', makeStall('#2d6a4f', '#eef0ff'));

  // Everlight Tree (Dim & Lit variants)
  const makeTree = (lit: boolean) => {
    const [c, ctx] = makeCanvas(96, 124);
    // Stone fountain pedestal
    ctx.fillStyle = '#4c527a';
    ctx.beginPath();
    ctx.ellipse(48, 104, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b91bf';
    ctx.beginPath();
    ctx.ellipse(48, 99, 32, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Trunk
    px(ctx, 43, 84, 10, 16, '#4a2c1e');
    // Tiered evergreen boughs
    const tiers = [
      [48, 22, 16, 22],
      [48, 38, 24, 24],
      [48, 56, 31, 26],
      [48, 74, 36, 24],
    ];
    tiers.forEach(([tx, ty, rx, ry]) => {
      ctx.fillStyle = '#183d30';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - rx, ty + ry);
      ctx.lineTo(tx + rx, ty + ry);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#255c47';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - rx + 5, ty + ry - 3);
      ctx.lineTo(tx + 2, ty + ry - 2);
      ctx.closePath();
      ctx.fill();

      // Snow tips
      px(ctx, tx - rx + 4, ty + ry - 3, 6, 3, '#eef0ff');
      px(ctx, tx + rx - 10, ty + ry - 3, 6, 3, '#dce2ff');
    });
    // Ornaments
    const ornaments = [
      [40, 52, '#d93848'],
      [55, 58, '#f4b966'],
      [34, 72, '#f4b966'],
      [50, 74, '#38bdf8'],
      [62, 82, '#d93848'],
      [30, 86, '#34d399'],
      [46, 90, '#f4b966'],
    ] as const;
    ornaments.forEach(([ox, oy, col]) => {
      px(ctx, ox, oy, 4, 4, lit ? col : '#4a4d6e');
    });
    // Top Star
    if (lit) {
      px(ctx, 42, 6, 12, 12, '#fde047');
      px(ctx, 45, 2, 6, 20, '#fffbeb');
      px(ctx, 38, 9, 20, 6, '#fffbeb');
    } else {
      px(ctx, 45, 11, 6, 6, '#646894');
    }
    return c;
  };
  registerCanvas(scene, 'prop_everlight_tree', makeTree(false));
  registerCanvas(scene, 'prop_everlight_tree_lit', makeTree(true));

  // Pine Trees
  const makePine = (variant: 'snow' | 'lights' | 'enchanted') => {
    const [c, ctx] = makeCanvas(56, 84);
    ctx.fillStyle = 'rgba(13,16,36,0.35)';
    ctx.beginPath();
    ctx.ellipse(28, 76, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, 25, 62, 6, 14, '#4a2c1e');
    const c1 = variant === 'enchanted' ? '#194754' : '#1b4738';
    const c2 = variant === 'enchanted' ? '#2c6e7a' : '#2b6b53';
    [
      [28, 12, 12, 18],
      [28, 26, 17, 20],
      [28, 42, 22, 22],
    ].forEach(([tx, ty, rx, ry]) => {
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - rx, ty + ry);
      ctx.lineTo(tx + rx, ty + ry);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - rx + 3, ty + ry - 2);
      ctx.lineTo(tx + 2, ty + ry - 2);
      ctx.closePath();
      ctx.fill();

      px(ctx, tx - 4, ty + 4, 8, 4, variant === 'enchanted' ? '#a5f3fc' : '#eef0ff');
    });
    if (variant === 'lights') {
      px(ctx, 22, 34, 3, 3, '#f4b966');
      px(ctx, 32, 42, 3, 3, '#e11d48');
      px(ctx, 20, 52, 3, 3, '#38bdf8');
      px(ctx, 34, 56, 3, 3, '#f4b966');
    } else if (variant === 'enchanted') {
      px(ctx, 21, 38, 3, 3, '#67e8f9');
      px(ctx, 33, 50, 3, 3, '#c084fc');
    }
    return c;
  };
  registerCanvas(scene, 'prop_pine_snow', makePine('snow'));
  registerCanvas(scene, 'prop_pine_lights', makePine('lights'));
  registerCanvas(scene, 'prop_pine_enchanted', makePine('enchanted'));

  // Lamp
  {
    const [c, ctx] = makeCanvas(28, 56);
    px(ctx, 12, 20, 4, 30, '#232645');
    px(ctx, 10, 46, 8, 4, '#363b66');
    px(ctx, 9, 10, 10, 12, '#1e2038');
    px(ctx, 11, 12, 6, 8, '#ffe3a8');
    px(ctx, 8, 8, 12, 3, '#eef0ff');
    registerCanvas(scene, 'prop_lamp', c);
  }

  // Chest
  {
    const [c, ctx] = makeCanvas(36, 32);
    px(ctx, 6, 12, 24, 16, '#6b3e26');
    px(ctx, 8, 14, 20, 12, '#965836');
    px(ctx, 6, 16, 24, 2, '#f4b966');
    px(ctx, 16, 15, 4, 5, '#fde047');
    px(ctx, 8, 10, 20, 3, '#eef0ff');
    registerCanvas(scene, 'prop_chest', c);
  }

  // Mailbox
  {
    const [c, ctx] = makeCanvas(28, 40);
    px(ctx, 12, 20, 4, 16, '#4a2c1e');
    px(ctx, 8, 8, 12, 14, '#b8323e');
    px(ctx, 10, 10, 8, 4, '#eef0ff');
    px(ctx, 18, 12, 3, 6, '#f4b966');
    registerCanvas(scene, 'prop_mailbox', c);
  }

  // Bench & Fence
  {
    const [c, ctx] = makeCanvas(44, 30);
    px(ctx, 6, 14, 32, 6, '#875035');
    px(ctx, 6, 8, 32, 4, '#6b3e26');
    px(ctx, 8, 18, 4, 8, '#3b2013');
    px(ctx, 32, 18, 4, 8, '#3b2013');
    px(ctx, 10, 6, 12, 2, '#eef0ff');
    registerCanvas(scene, 'prop_bench', c);
  }
  {
    const [c, ctx] = makeCanvas(40, 28);
    px(ctx, 6, 8, 4, 16, '#6b3e26');
    px(ctx, 30, 8, 4, 16, '#6b3e26');
    px(ctx, 4, 12, 32, 3, '#8f5538');
    px(ctx, 4, 18, 32, 3, '#8f5538');
    registerCanvas(scene, 'prop_fence', c);
  }

  // Gift Pile
  {
    const [c, ctx] = makeCanvas(38, 32);
    px(ctx, 6, 14, 12, 12, '#b8323e');
    px(ctx, 11, 14, 2, 12, '#f4b966');
    px(ctx, 20, 16, 12, 10, '#2d6a4f');
    px(ctx, 25, 16, 2, 10, '#eef0ff');
    px(ctx, 12, 6, 10, 9, '#3b82f6');
    px(ctx, 16, 6, 2, 9, '#fde047');
    registerCanvas(scene, 'prop_gift_pile', c);
  }

  // Snowman prop fallback
  {
    const [c, ctx] = makeCanvas(34, 46);
    px(ctx, 9, 26, 16, 14, '#eef0ff');
    px(ctx, 11, 16, 12, 11, '#eef0ff');
    px(ctx, 12, 8, 10, 9, '#eef0ff');
    px(ctx, 11, 4, 12, 4, '#1e2038');
    px(ctx, 12, 16, 10, 3, '#b8323e');
    registerCanvas(scene, 'prop_snowman', c);
  }

  // Singing Mushrooms
  const makeMush = (cap: string, glow: string) => {
    const [c, ctx] = makeCanvas(34, 36);
    px(ctx, 13, 18, 8, 14, '#e2e8f0');
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(17, 16, 11, Math.PI, 0);
    ctx.fill();
    px(ctx, 11, 10, 4, 4, glow);
    px(ctx, 19, 12, 3, 3, glow);
    registerCanvas(scene, `prop_mushroom_${cap === '#38bdf8' ? 'blue' : cap === '#e11d48' ? 'red' : cap === '#fbbf24' ? 'gold' : 'violet'}`, c);
  };
  makeMush('#38bdf8', '#e0f2fe');
  makeMush('#e11d48', '#fecdd3');
  makeMush('#fbbf24', '#fef9c3');
  makeMush('#a855f7', '#f3e8ff');

  // Ice Mirror
  {
    const [c, ctx] = makeCanvas(38, 52);
    px(ctx, 10, 38, 18, 8, '#4a5580');
    px(ctx, 13, 8, 12, 30, '#bae6fd');
    px(ctx, 15, 10, 8, 26, '#e0f2fe');
    px(ctx, 16, 14, 3, 12, '#ffffff');
    registerCanvas(scene, 'prop_ice_mirror', c);
  }

  // Star Dial
  {
    const [c, ctx] = makeCanvas(44, 48);
    px(ctx, 12, 30, 20, 14, '#474c78');
    ctx.strokeStyle = '#f4b966';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(22, 18, 12, 0, Math.PI * 2);
    ctx.stroke();
    px(ctx, 20, 12, 4, 12, '#fde047');
    px(ctx, 16, 16, 12, 4, '#fde047');
    registerCanvas(scene, 'prop_star_dial', c);
  }

  // Gear Machine & Workbench & Hearth
  {
    const [c, ctx] = makeCanvas(56, 54);
    px(ctx, 8, 18, 40, 30, '#78350f');
    px(ctx, 12, 22, 32, 22, '#92400e');
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(22, 28, 8, 0, Math.PI * 2);
    ctx.arc(36, 34, 6, 0, Math.PI * 2);
    ctx.stroke();
    registerCanvas(scene, 'prop_gear_machine', c);
  }
  {
    const [c, ctx] = makeCanvas(48, 38);
    px(ctx, 6, 16, 36, 8, '#8b4a3a');
    px(ctx, 10, 24, 5, 10, '#4a2818');
    px(ctx, 33, 24, 5, 10, '#4a2818');
    px(ctx, 14, 11, 8, 5, '#f4b966');
    px(ctx, 26, 10, 8, 6, '#34d399');
    registerCanvas(scene, 'prop_workbench', c);
  }
  {
    const [c, ctx] = makeCanvas(46, 50);
    px(ctx, 8, 12, 30, 34, '#594245');
    px(ctx, 14, 24, 18, 20, '#1f1416');
    px(ctx, 17, 30, 12, 12, '#fb923c');
    px(ctx, 20, 32, 6, 8, '#fde047');
    registerCanvas(scene, 'prop_hearth_fire', c);
  }

  // Fishing pier, Portal arch, Fox burrow, Keepsake sparkle
  {
    const [c, ctx] = makeCanvas(48, 36);
    px(ctx, 10, 12, 4, 20, '#5c3a21');
    px(ctx, 34, 12, 4, 20, '#5c3a21');
    px(ctx, 6, 16, 36, 4, '#8b5a2b');
    px(ctx, 18, 6, 2, 14, '#d97706');
    px(ctx, 20, 7, 10, 2, '#eef0ff');
    registerCanvas(scene, 'prop_fishing_pier', c);
  }
  {
    const [c, ctx] = makeCanvas(44, 52);
    px(ctx, 6, 14, 6, 32, '#5c3d2e');
    px(ctx, 32, 14, 6, 32, '#5c3d2e');
    px(ctx, 4, 10, 36, 6, '#7a513d');
    px(ctx, 18, 8, 8, 8, '#f4b966');
    ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
    ctx.fillRect(12, 16, 20, 28);
    registerCanvas(scene, 'prop_portal_arch', c);
  }
  {
    const [c, ctx] = makeCanvas(38, 30);
    ctx.fillStyle = '#c8d6f0';
    ctx.beginPath();
    ctx.ellipse(19, 18, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#181933';
    ctx.beginPath();
    ctx.ellipse(19, 19, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, 26, 6, 4, 14, '#6b3e26');
    px(ctx, 29, 7, 6, 4, '#f4b966');
    registerCanvas(scene, 'prop_fox_burrow', c);
  }
  {
    const [c, ctx] = makeCanvas(28, 28);
    px(ctx, 13, 4, 2, 20, '#fde047');
    px(ctx, 4, 13, 20, 2, '#fde047');
    px(ctx, 10, 10, 8, 8, '#fffbeb');
    registerCanvas(scene, 'prop_keepsake_sparkle', c);
  }

  // Soft warm glow sprite for lanterns & Lumi
  {
    const [c, ctx] = makeCanvas(96, 96);
    const g = ctx.createRadialGradient(48, 48, 4, 48, 48, 46);
    g.addColorStop(0, 'rgba(255, 224, 140, 0.72)');
    g.addColorStop(0.5, 'rgba(244, 185, 102, 0.24)');
    g.addColorStop(1, 'rgba(244, 185, 102, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
    registerCanvas(scene, 'fx_warm_glow', c);
  }
}

function drawPlayerFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  dir: 'down' | 'up' | 'left' | 'right',
  step: number,
  wardrobe: WardrobeSelection
) {
  const hat = WARDROBE_ITEMS.find((i) => i.id === wardrobe.hat) || WARDROBE_ITEMS[1];
  const coat = WARDROBE_ITEMS.find((i) => i.id === wardrobe.coat) || WARDROBE_ITEMS[4];
  const scarf = WARDROBE_ITEMS.find((i) => i.id === wardrobe.scarf) || WARDROBE_ITEMS[8];
  const boots = WARDROBE_ITEMS.find((i) => i.id === wardrobe.boots) || WARDROBE_ITEMS[12];

  const bob = step === 0 ? 0 : step === 1 ? -1 : 1;

  // Shadow
  ctx.fillStyle = 'rgba(13, 16, 36, 0.45)';
  ctx.beginPath();
  ctx.ellipse(ox + 16, oy + 36, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots / Legs
  const leftLegY = step === 1 ? oy + 30 : oy + 31;
  const rightLegY = step === 2 ? oy + 30 : oy + 31;
  px(ctx, ox + 11, leftLegY, 4, 5, boots.primaryColor);
  px(ctx, ox + 17, rightLegY, 4, 5, boots.primaryColor);
  px(ctx, ox + 11, leftLegY, 4, 1, boots.secondaryColor);
  px(ctx, ox + 17, rightLegY, 4, 1, boots.secondaryColor);

  // Coat Body
  px(ctx, ox + 9, oy + 19 + bob, 14, 13, '#19182e');
  px(ctx, ox + 10, oy + 20 + bob, 12, 11, coat.primaryColor);
  px(ctx, ox + 10, oy + 29 + bob, 12, 2, coat.secondaryColor);
  if (dir === 'down') {
    px(ctx, ox + 15, oy + 21 + bob, 2, 8, coat.secondaryColor);
  }

  // Scarf
  px(ctx, ox + 9, oy + 18 + bob, 14, 4, scarf.primaryColor);
  if (dir !== 'up') {
    const tailX = dir === 'left' ? ox + 19 : dir === 'right' ? ox + 9 : ox + 17;
    px(ctx, tailX, oy + 21 + bob, 4, 6 + (step === 1 ? 1 : 0), scarf.secondaryColor);
  }

  // Head
  px(ctx, ox + 9, oy + 7 + bob, 14, 12, '#19182e');
  px(ctx, ox + 10, oy + 8 + bob, 12, 10, dir === 'up' ? '#5c3a2e' : '#f7cfb6');

  // Hair & Eyes
  px(ctx, ox + 10, oy + 7 + bob, 12, 4, '#5c3a2e');
  if (dir === 'down') {
    px(ctx, ox + 12, oy + 13 + bob, 2, 2, '#1e1b33');
    px(ctx, ox + 18, oy + 13 + bob, 2, 2, '#1e1b33');
    px(ctx, ox + 11, oy + 15 + bob, 2, 1, '#f4978e');
    px(ctx, ox + 19, oy + 15 + bob, 2, 1, '#f4978e');
  } else if (dir === 'left') {
    px(ctx, ox + 11, oy + 13 + bob, 2, 2, '#1e1b33');
    px(ctx, ox + 17, oy + 9 + bob, 5, 8, '#5c3a2e');
  } else if (dir === 'right') {
    px(ctx, ox + 19, oy + 13 + bob, 2, 2, '#1e1b33');
    px(ctx, ox + 10, oy + 9 + bob, 5, 8, '#5c3a2e');
  } else {
    px(ctx, ox + 10, oy + 8 + bob, 12, 9, '#5c3a2e');
  }

  // Hat
  if (hat.id !== 'hat_none') {
    px(ctx, ox + 9, oy + 4 + bob, 14, 5, hat.primaryColor);
    px(ctx, ox + 8, oy + 8 + bob, 16, 2, hat.secondaryColor);
    px(ctx, ox + 14, oy + 2 + bob, 4, 3, hat.secondaryColor);
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function createPaletteSwappedPlayerCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  wardrobe: WardrobeSelection
): HTMLCanvasElement {
  const w = source.width || 40;
  const h = source.height || 66;
  const [c, ctx] = makeCanvas(w, h);
  ctx.drawImage(source, 0, 0);

  const isDefault =
    wardrobe.hat === 'hat_festive' &&
    wardrobe.coat === 'coat_crimson' &&
    wardrobe.scarf === 'scarf_red' &&
    wardrobe.boots === 'boots_oak';
  if (isDefault) return c;

  const coat = WARDROBE_ITEMS.find((i) => i.id === wardrobe.coat) || WARDROBE_ITEMS[4];
  const scarf = WARDROBE_ITEMS.find((i) => i.id === wardrobe.scarf) || WARDROBE_ITEMS[8];
  const boots = WARDROBE_ITEMS.find((i) => i.id === wardrobe.boots) || WARDROBE_ITEMS[12];
  const hat = WARDROBE_ITEMS.find((i) => i.id === wardrobe.hat) || WARDROBE_ITEMS[1];

  const [cr, cg, cb] = hexToRgb(coat.primaryColor);
  const [sr, sg, sb] = hexToRgb(scarf.primaryColor);
  const [br, bg, bb] = hexToRgb(boots.primaryColor);
  const [hr, hg, hb] = hexToRgb(hat.primaryColor);

  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = d[i + 3];
      if (a < 20) continue;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];

      const isRedGarment = r > g * 1.32 && r > b * 1.28 && r > 70;
      const lum = Math.min(1.25, Math.max(0.45, (r * 0.4 + g * 0.4 + b * 0.2) / 115));

      if (y >= h * 0.38 && y < h * 0.55 && isRedGarment && wardrobe.scarf !== 'scarf_red') {
        d[i] = Math.min(255, Math.round(sr * lum));
        d[i + 1] = Math.min(255, Math.round(sg * lum));
        d[i + 2] = Math.min(255, Math.round(sb * lum));
      } else if (y >= h * 0.52 && isRedGarment && wardrobe.coat !== 'coat_crimson') {
        d[i] = Math.min(255, Math.round(cr * lum));
        d[i + 1] = Math.min(255, Math.round(cg * lum));
        d[i + 2] = Math.min(255, Math.round(cb * lum));
      } else if (y >= h * 0.80 && r > b + 15 && r > 65 && wardrobe.boots !== 'boots_oak') {
        d[i] = Math.min(255, Math.round(br * lum));
        d[i + 1] = Math.min(255, Math.round(bg * lum));
        d[i + 2] = Math.min(255, Math.round(bb * lum));
      } else if (y < h * 0.24 && wardrobe.hat !== 'hat_festive' && wardrobe.hat !== 'hat_none') {
        // Subtle colored winter cap band on crown of head
        if (y > h * 0.08 && y < h * 0.20 && r > 55) {
          d[i] = Math.min(255, Math.round(hr * 0.85));
          d[i + 1] = Math.min(255, Math.round(hg * 0.85));
          d[i + 2] = Math.min(255, Math.round(hb * 0.85));
        }
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  return c;
}

export function generatePlayerTextures(scene: Phaser.Scene, wardrobe: WardrobeSelection) {
  const realKeys = [
    'player_down',
    'player_up',
    'player_left',
    'player_right',
    'player_walk_0',
    'player_walk_1',
    'player_walk_2',
    'player_walk_3',
    'player_walk_4',
    'player_walk_5',
    'player_walk_left_0',
    'player_walk_left_1',
    'player_walk_left_2',
    'player_walk_left_3',
    'player_walk_left_4',
    'player_walk_left_5',
  ];

  for (const suffix of realKeys) {
    const srcKey = `real_${suffix}`;
    if (scene.textures.exists(srcKey)) {
      const srcImg = scene.textures.get(srcKey).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
      const swapped = createPaletteSwappedPlayerCanvas(srcImg, wardrobe);
      registerCanvas(scene, `custom_${suffix}`, swapped);
    }
  }

  const dirs: ('down' | 'up' | 'left' | 'right')[] = ['down', 'up', 'left', 'right'];
  dirs.forEach((d) => {
    for (let f = 0; f < 3; f++) {
      const [c, ctx] = makeCanvas(32, 40);
      drawPlayerFrame(ctx, 0, 0, d, f, wardrobe);
      registerCanvas(scene, `player_${d}_${f}`, c);
    }
  });
}

function generateNPCs(scene: Phaser.Scene) {
  const makeChar = (
    key: string,
    robe: string,
    trim: string,
    hair: string,
    hat?: string
  ) => {
    const [c, ctx] = makeCanvas(32, 40);
    ctx.fillStyle = 'rgba(13,16,36,0.45)';
    ctx.beginPath();
    ctx.ellipse(16, 36, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, 10, 20, 12, 14, robe);
    px(ctx, 12, 20, 8, 12, trim);
    px(ctx, 10, 8, 12, 11, '#f7cfb6');
    px(ctx, 10, 7, 12, 4, hair);
    px(ctx, 12, 13, 2, 2, '#1e1b33');
    px(ctx, 18, 13, 2, 2, '#1e1b33');
    if (hat) px(ctx, 9, 4, 14, 5, hat);
    registerCanvas(scene, key, c);
  };

  makeChar('npc_rowan', '#254175', '#d4a359', '#e2e8f0');
  makeChar('npc_mara', '#8f3448', '#fef3c7', '#7c3f26', '#eef0ff');
  makeChar('npc_barnaby', '#312e81', '#f4b966', '#cbd5e1', '#1e1b4b');

  // Lumi (Glowing Floating Star)
  {
    const [c, ctx] = makeCanvas(28, 28);
    px(ctx, 12, 2, 4, 24, '#fde047');
    px(ctx, 2, 12, 24, 4, '#fde047');
    px(ctx, 7, 7, 14, 14, '#fef08a');
    px(ctx, 10, 11, 2, 3, '#1e1b33');
    px(ctx, 16, 11, 2, 3, '#1e1b33');
    registerCanvas(scene, 'npc_lumi', c);
  }

  // Niv (Snow Fox)
  {
    const [c, ctx] = makeCanvas(32, 32);
    px(ctx, 8, 18, 14, 10, '#f8fafc');
    px(ctx, 20, 16, 8, 8, '#ea580c');
    px(ctx, 24, 14, 4, 4, '#ffffff');
    px(ctx, 8, 10, 12, 10, '#ea580c');
    px(ctx, 9, 6, 3, 5, '#ea580c');
    px(ctx, 16, 6, 3, 5, '#ea580c');
    px(ctx, 11, 13, 2, 2, '#1e1b33');
    px(ctx, 16, 13, 2, 2, '#1e1b33');
    px(ctx, 10, 18, 10, 3, '#38bdf8');
    registerCanvas(scene, 'npc_niv', c);
  }

  // Sylvan (Forest Spirit)
  {
    const [c, ctx] = makeCanvas(32, 40);
    px(ctx, 9, 14, 14, 22, '#2dd4bf');
    px(ctx, 11, 10, 10, 12, '#ccfbf1');
    px(ctx, 8, 6, 4, 6, '#99f6e4');
    px(ctx, 20, 6, 4, 6, '#99f6e4');
    px(ctx, 13, 14, 2, 2, '#134e4a');
    px(ctx, 17, 14, 2, 2, '#134e4a');
    registerCanvas(scene, 'npc_sylvan', c);
  }

  // Pippin (Penguin)
  {
    const [c, ctx] = makeCanvas(30, 34);
    px(ctx, 8, 10, 14, 20, '#1e293b');
    px(ctx, 10, 14, 10, 14, '#f8fafc');
    px(ctx, 11, 13, 2, 2, '#0f172a');
    px(ctx, 17, 13, 2, 2, '#0f172a');
    px(ctx, 13, 15, 4, 2, '#f59e0b');
    px(ctx, 9, 18, 12, 3, '#e11d48');
    registerCanvas(scene, 'npc_pippin', c);
  }

  // Pip (Clockwork Toymaker)
  {
    const [c, ctx] = makeCanvas(32, 38);
    px(ctx, 10, 18, 12, 16, '#b45309');
    px(ctx, 12, 20, 8, 10, '#f4b966');
    px(ctx, 10, 8, 12, 10, '#d97706');
    px(ctx, 12, 12, 2, 2, '#fef08a');
    px(ctx, 18, 12, 2, 2, '#fef08a');
    px(ctx, 14, 4, 4, 4, '#fbbf24');
    registerCanvas(scene, 'npc_pip', c);
  }

  // Snowy (Living Snowman)
  {
    const [c, ctx] = makeCanvas(32, 42);
    px(ctx, 7, 24, 18, 14, '#eef0ff');
    px(ctx, 9, 15, 14, 11, '#eef0ff');
    px(ctx, 11, 7, 10, 9, '#eef0ff');
    px(ctx, 10, 3, 12, 4, '#1e1b33');
    px(ctx, 13, 10, 2, 2, '#1e1b33');
    px(ctx, 17, 10, 2, 2, '#1e1b33');
    px(ctx, 15, 12, 4, 2, '#fb923c');
    px(ctx, 10, 15, 12, 3, '#b8323e');
    registerCanvas(scene, 'npc_snowy', c);
  }

  // Alder (Reindeer)
  {
    const [c, ctx] = makeCanvas(34, 38);
    px(ctx, 8, 18, 16, 12, '#78350f');
    px(ctx, 10, 28, 3, 8, '#451a03');
    px(ctx, 20, 28, 3, 8, '#451a03');
    px(ctx, 18, 10, 10, 10, '#92400e');
    px(ctx, 19, 3, 2, 7, '#d97706');
    px(ctx, 25, 3, 2, 7, '#d97706');
    px(ctx, 26, 14, 3, 2, '#e11d48');
    registerCanvas(scene, 'npc_deer', c);
  }
}

export function generateAllPixelAssets(scene: Phaser.Scene, wardrobe: WardrobeSelection) {
  generateTiles(scene);
  generateProps(scene);
  generateNPCs(scene);
  generatePlayerTextures(scene, wardrobe);
}

export function getPropTextureKey(type: PropType, _everlightRestored = false): string {
  return `prop_${type}`;
}

export function renderPortraitDataUrl(speakerId: string, wardrobe?: WardrobeSelection): string {
  const [c, ctx] = makeCanvas(64, 64);
  px(ctx, 0, 0, 64, 64, '#1e2147');
  px(ctx, 2, 2, 60, 60, '#292d5c');

  if (speakerId === 'player' && wardrobe) {
    drawPlayerFrame(ctx, 16, 14, 'down', 0, wardrobe);
    return c.toDataURL();
  }

  const colors: Record<string, { body: string; head: string; accent: string; detail: string }> = {
    elder_rowan: { body: '#254175', head: '#f7cfb6', accent: '#e2e8f0', detail: '#d4a359' },
    mara: { body: '#8f3448', head: '#f7cfb6', accent: '#eef0ff', detail: '#7c3f26' },
    lumi: { body: '#fde047', head: '#fef08a', accent: '#fffbeb', detail: '#f59e0b' },
    niv: { body: '#ea580c', head: '#ea580c', accent: '#f8fafc', detail: '#38bdf8' },
    sylvan: { body: '#14b8a6', head: '#99f6e4', accent: '#ccfbf1', detail: '#2dd4bf' },
    pippin: { body: '#1e293b', head: '#1e293b', accent: '#f8fafc', detail: '#e11d48' },
    barnaby: { body: '#312e81', head: '#f7cfb6', accent: '#cbd5e1', detail: '#f4b966' },
    pip: { body: '#b45309', head: '#d97706', accent: '#f4b966', detail: '#fef08a' },
    snowy: { body: '#eef0ff', head: '#eef0ff', accent: '#b8323e', detail: '#fb923c' },
  };
  const pal = colors[speakerId] || colors.elder_rowan;

  if (speakerId === 'lumi') {
    px(ctx, 28, 12, 8, 40, '#fde047');
    px(ctx, 12, 28, 40, 8, '#fde047');
    px(ctx, 20, 20, 24, 24, '#fef08a');
    px(ctx, 25, 28, 4, 5, '#1e1b33');
    px(ctx, 35, 28, 4, 5, '#1e1b33');
  } else if (speakerId === 'niv') {
    px(ctx, 18, 34, 28, 22, '#f8fafc');
    px(ctx, 18, 18, 28, 20, '#ea580c');
    px(ctx, 18, 10, 8, 10, '#ea580c');
    px(ctx, 38, 10, 8, 10, '#ea580c');
    px(ctx, 24, 24, 4, 4, '#1e1b33');
    px(ctx, 36, 24, 4, 4, '#1e1b33');
    px(ctx, 20, 36, 24, 6, '#38bdf8');
  } else {
    px(ctx, 16, 40, 32, 22, pal.body);
    px(ctx, 18, 16, 28, 24, pal.head);
    px(ctx, 16, 12, 32, 8, pal.accent);
    px(ctx, 24, 26, 4, 4, '#1e1b33');
    px(ctx, 36, 26, 4, 4, '#1e1b33');
    px(ctx, 22, 40, 20, 6, pal.detail);
  }

  return c.toDataURL();
}
