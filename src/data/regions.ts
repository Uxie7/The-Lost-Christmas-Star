import { RegionDefinition, RegionId, TileType } from '../types/game';

function createGrid(width: number, height: number, fill: TileType): TileType[][] {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => fill));
}

function paintRect(grid: TileType[][], x1: number, y1: number, x2: number, y2: number, tile: TileType) {
  for (let y = y1; y <= y2; y++) {
    for (let x = x1; x <= x2; x++) {
      if (grid[y] && grid[y][x] !== undefined) {
        grid[y][x] = tile;
      }
    }
  }
}

// 1. FROSTFALL VILLAGE (18x18)
const villageTiles = createGrid(18, 18, 'snow');
paintRect(villageTiles, 6, 6, 11, 11, 'cobble'); // Central square
paintRect(villageTiles, 1, 8, 16, 9, 'cobble');  // West-East avenue
paintRect(villageTiles, 8, 1, 9, 16, 'cobble');  // North-South avenue
paintRect(villageTiles, 10, 4, 16, 4, 'wood_path'); // NE path to Old Workshop
paintRect(villageTiles, 10, 4, 10, 6, 'wood_path');
paintRect(villageTiles, 8, 8, 9, 9, 'glow_tile'); // Center pedestal plaza

// 2. WHISPERING WOODS (18x18)
const woodsTiles = createGrid(18, 18, 'forest_moss');
paintRect(woodsTiles, 0, 0, 17, 1, 'dark_snow');
paintRect(woodsTiles, 0, 16, 17, 17, 'dark_snow');
paintRect(woodsTiles, 2, 8, 16, 9, 'wood_path');
paintRect(woodsTiles, 8, 1, 9, 13, 'wood_path');
paintRect(woodsTiles, 5, 5, 11, 11, 'forest_moss');
paintRect(woodsTiles, 7, 7, 9, 9, 'glow_tile'); // Sylvan sanctuary clearing

// 3. GLIMMERGLASS LAKE (18x18)
const lakeTiles = createGrid(18, 18, 'snow');
paintRect(lakeTiles, 3, 5, 14, 14, 'ice'); // Frozen lake surface
paintRect(lakeTiles, 5, 12, 12, 15, 'water'); // Open icy fishing water at southern edge
paintRect(lakeTiles, 8, 1, 9, 6, 'wood_path'); // Northern arrival pier
paintRect(lakeTiles, 8, 9, 9, 12, 'stone_bridge'); // Fishing pier over ice/water
paintRect(lakeTiles, 7, 7, 10, 9, 'glow_tile'); // Central Ice Mirror island

// 4. SNOWPEAK MOUNTAIN (18x18)
const mountainTiles = createGrid(18, 18, 'dark_snow');
paintRect(mountainTiles, 4, 4, 13, 13, 'snow');
paintRect(mountainTiles, 8, 10, 9, 16, 'stone_bridge'); // Southern cloud bridge
paintRect(mountainTiles, 8, 5, 9, 10, 'cobble');
paintRect(mountainTiles, 10, 8, 16, 9, 'stone_bridge'); // Eastern ridge bridge
paintRect(mountainTiles, 7, 4, 10, 6, 'glow_tile'); // Observatory plaza

// 5. THE OLD WORKSHOP (18x18)
const workshopTiles = createGrid(18, 18, 'workshop_floor');
paintRect(workshopTiles, 0, 0, 17, 1, 'dark_snow');
paintRect(workshopTiles, 0, 16, 17, 17, 'dark_snow');
paintRect(workshopTiles, 0, 0, 1, 17, 'dark_snow');
paintRect(workshopTiles, 16, 0, 17, 17, 'dark_snow');
paintRect(workshopTiles, 2, 13, 5, 15, 'wood_path');
paintRect(workshopTiles, 5, 8, 12, 12, 'cobble');
paintRect(workshopTiles, 7, 7, 10, 9, 'glow_tile'); // First Everlight Gear Hearth

export const REGIONS: Record<RegionId, RegionDefinition> = {
  frostfall_village: {
    id: 'frostfall_village',
    name: 'Frostfall Village',
    subtitle: 'Heart of Everfrost',
    description:
      'A cozy snow-blanketed market village with warm bakeries, twinkling stalls, and the dimmed Everlight Tree in its cobblestone square.',
    ambientColor: '#1a1d3a',
    width: 18,
    height: 18,
    spawn: { tx: 9, ty: 12 },
    tiles: villageTiles,
    npcs: [
      {
        id: 'elder_rowan',
        name: 'Elder Rowan',
        role: 'The Village Keeper',
        spriteKey: 'npc_rowan',
        tx: 7,
        ty: 9,
        defaultDialogueId: 'elder_rowan_intro',
      },
      {
        id: 'lumi',
        name: 'Lumi',
        role: 'Everlight Spark',
        spriteKey: 'npc_lumi',
        tx: 10,
        ty: 9,
        defaultDialogueId: 'lumi_intro',
      },
      {
        id: 'mara',
        name: 'Mara',
        role: 'Village Baker',
        spriteKey: 'npc_mara',
        tx: 5,
        ty: 6,
        defaultDialogueId: 'mara_intro',
      },
      {
        id: 'niv',
        name: 'Niv',
        role: 'Snow Fox',
        spriteKey: 'npc_niv',
        tx: 13,
        ty: 7,
        defaultDialogueId: 'niv_intro',
      },
      {
        id: 'snowy',
        name: 'Snowy',
        role: 'Living Snowman',
        spriteKey: 'npc_snowy',
        tx: 6,
        ty: 11,
        defaultDialogueId: 'snowy_intro',
      },
    ],
    props: [
      // Central Everlight Tree
      {
        id: 'village_everlight_tree',
        type: 'everlight_tree',
        tx: 8,
        ty: 8,
        solid: true,
        label: 'The Everlight Tree',
        interactType: 'everlight_pedestal',
      },
      // Buildings
      {
        id: 'village_bakery',
        type: 'bakery',
        tx: 4,
        ty: 4,
        solid: true,
        label: "Mara's Bakery",
        interactType: 'shop',
      },
      {
        id: 'village_keepers_hall',
        type: 'keepers_hall',
        tx: 12,
        ty: 3,
        solid: true,
        label: "Keeper's Hall",
      },
      {
        id: 'village_inn',
        type: 'inn',
        tx: 4,
        ty: 12,
        solid: true,
        label: 'Frostfall Inn (Rest & Advance Time)',
        interactType: 'rest',
      },
      {
        id: 'village_market_red',
        type: 'market_red',
        tx: 6,
        ty: 5,
        solid: true,
        label: 'Festive Crafting Bench',
        interactType: 'craft',
      },
      {
        id: 'village_market_green',
        type: 'market_green',
        tx: 11,
        ty: 6,
        solid: true,
        label: 'Market Goods Stall',
        interactType: 'shop',
      },
      // Lamps
      { id: 'v_lamp_1', type: 'lamp', tx: 6, ty: 7, solid: true },
      { id: 'v_lamp_2', type: 'lamp', tx: 11, ty: 7, solid: true },
      { id: 'v_lamp_3', type: 'lamp', tx: 6, ty: 10, solid: true },
      { id: 'v_lamp_4', type: 'lamp', tx: 11, ty: 10, solid: true },
      // Interactive Objects
      {
        id: 'v_mailbox',
        type: 'mailbox',
        tx: 10,
        ty: 11,
        solid: true,
        label: 'Village Chronicle Postbox',
        interactType: 'mailbox',
        loreId: 'lore_everlight_origin',
      },
      {
        id: 'v_chest_1',
        type: 'chest',
        tx: 2,
        ty: 14,
        solid: true,
        label: 'Snowy Supply Chest',
        interactType: 'chest',
        lootItemId: 'frostberry',
        lootCoins: 35,
      },
      {
        id: 'v_keepsake_1',
        type: 'keepsake_sparkle',
        tx: 14,
        ty: 13,
        solid: false,
        label: 'Buried Cinnamon Pinecone',
        interactType: 'collectible',
        lootItemId: 'cinnamon_pinecone',
      },
      {
        id: 'v_keepsake_2',
        type: 'keepsake_sparkle',
        tx: 2,
        ty: 3,
        solid: false,
        label: 'Lost Golden Bell',
        interactType: 'collectible',
        lootItemId: 'golden_sleigh_bell',
      },
      // Trees & Props
      { id: 'v_pine_1', type: 'pine_lights', tx: 2, ty: 2, solid: true },
      { id: 'v_pine_2', type: 'pine_snow', tx: 15, ty: 2, solid: true },
      { id: 'v_pine_3', type: 'pine_lights', tx: 15, ty: 14, solid: true },
      { id: 'v_pine_4', type: 'pine_snow', tx: 2, ty: 15, solid: true },
      { id: 'v_pine_5', type: 'pine_snow', tx: 13, ty: 12, solid: true },
      { id: 'v_bench_1', type: 'bench', tx: 10, ty: 7, solid: true },
      { id: 'v_gifts_1', type: 'gift_pile', tx: 9, ty: 7, solid: false },
      // Portals
      {
        id: 'portal_to_woods',
        type: 'portal_arch',
        tx: 1,
        ty: 8,
        solid: false,
        label: 'Path to Whispering Woods',
        interactType: 'portal',
        targetRegion: 'whispering_woods',
        targetSpawn: { tx: 14, ty: 8 },
      },
      {
        id: 'portal_to_lake',
        type: 'portal_arch',
        tx: 8,
        ty: 16,
        solid: false,
        label: 'Path to Glimmerglass Lake',
        interactType: 'portal',
        targetRegion: 'glimmerglass_lake',
        targetSpawn: { tx: 8, ty: 3 },
      },
      {
        id: 'portal_to_mountain',
        type: 'portal_arch',
        tx: 8,
        ty: 1,
        solid: false,
        label: 'Trail to Snowpeak Mountain',
        interactType: 'portal',
        targetRegion: 'snowpeak_mountain',
        targetSpawn: { tx: 8, ty: 14 },
      },
      {
        id: 'portal_to_workshop',
        type: 'portal_arch',
        tx: 16,
        ty: 4,
        solid: false,
        label: 'Gate to The Old Workshop',
        interactType: 'portal',
        targetRegion: 'old_workshop',
        targetSpawn: { tx: 4, ty: 14 },
        requiresFlag: 'workshop_unlocked',
      },
    ],
  },

  whispering_woods: {
    id: 'whispering_woods',
    name: 'Whispering Woods',
    subtitle: 'Sanctuary of Wonder',
    description:
      'An enchanted pine forest glowing with musical mushrooms, talking wildlife, and hidden frost trails.',
    fragment: 'wonder',
    ambientColor: '#112233',
    width: 18,
    height: 18,
    spawn: { tx: 14, ty: 8 },
    tiles: woodsTiles,
    npcs: [
      {
        id: 'sylvan',
        name: 'Sylvan',
        role: 'Forest Spirit',
        spriteKey: 'npc_sylvan',
        tx: 8,
        ty: 7,
        defaultDialogueId: 'sylvan_intro',
      },
      {
        id: 'alder_deer',
        name: 'Alder',
        role: 'Woodland Reindeer',
        spriteKey: 'npc_deer',
        tx: 11,
        ty: 11,
        defaultDialogueId: 'sylvan_clue',
      },
    ],
    props: [
      {
        id: 'w_mush_blue',
        type: 'mushroom_blue',
        tx: 6,
        ty: 8,
        solid: true,
        label: 'Singing Mushroom Ring (Wonder Puzzle)',
        interactType: 'puzzle',
        puzzleId: 'mushrooms_wonder',
      },
      {
        id: 'w_mush_red',
        type: 'mushroom_red',
        tx: 10,
        ty: 8,
        solid: true,
        label: 'Singing Mushroom Ring (Wonder Puzzle)',
        interactType: 'puzzle',
        puzzleId: 'mushrooms_wonder',
      },
      {
        id: 'w_mush_gold',
        type: 'mushroom_gold',
        tx: 8,
        ty: 10,
        solid: true,
        label: 'Singing Mushroom Ring (Wonder Puzzle)',
        interactType: 'puzzle',
        puzzleId: 'mushrooms_wonder',
      },
      {
        id: 'w_mush_violet',
        type: 'mushroom_violet',
        tx: 8,
        ty: 6,
        solid: true,
        label: 'Singing Mushroom Ring (Wonder Puzzle)',
        interactType: 'puzzle',
        puzzleId: 'mushrooms_wonder',
      },
      {
        id: 'w_cottage',
        type: 'woodland_cottage',
        tx: 4,
        ty: 4,
        solid: true,
        label: 'Hidden Forest Cottage',
      },
      {
        id: 'w_mailbox',
        type: 'mailbox',
        tx: 5,
        ty: 6,
        solid: true,
        label: 'Carved Bark Lore Post',
        interactType: 'mailbox',
        loreId: 'lore_woods_melody',
      },
      {
        id: 'w_chest_1',
        type: 'chest',
        tx: 3,
        ty: 13,
        solid: true,
        label: 'Mossy Treasure Chest',
        interactType: 'chest',
        lootItemId: 'silver_wool',
        lootCoins: 45,
      },
      {
        id: 'w_keep_1',
        type: 'keepsake_sparkle',
        tx: 13,
        ty: 4,
        solid: false,
        label: 'Glimmer Mint Patch',
        interactType: 'collectible',
        lootItemId: 'glimmer_mint',
      },
      {
        id: 'w_keep_2',
        type: 'keepsake_sparkle',
        tx: 4,
        ty: 10,
        solid: false,
        label: 'Faded Festival Letter',
        interactType: 'collectible',
        lootItemId: 'old_festival_letter',
      },
      { id: 'w_pine_1', type: 'pine_enchanted', tx: 2, ty: 2, solid: true },
      { id: 'w_pine_2', type: 'pine_enchanted', tx: 14, ty: 2, solid: true },
      { id: 'w_pine_3', type: 'pine_enchanted', tx: 2, ty: 14, solid: true },
      { id: 'w_pine_4', type: 'pine_enchanted', tx: 15, ty: 14, solid: true },
      { id: 'w_pine_5', type: 'pine_snow', tx: 12, ty: 5, solid: true },
      {
        id: 'portal_woods_to_village',
        type: 'portal_arch',
        tx: 16,
        ty: 8,
        solid: false,
        label: 'Return to Frostfall Village',
        interactType: 'portal',
        targetRegion: 'frostfall_village',
        targetSpawn: { tx: 3, ty: 8 },
      },
      {
        id: 'portal_woods_to_mountain',
        type: 'fox_burrow',
        tx: 8,
        ty: 1,
        solid: false,
        label: 'Niv’s Secret Shortcut to Snowpeak',
        interactType: 'portal',
        targetRegion: 'snowpeak_mountain',
        targetSpawn: { tx: 8, ty: 14 },
      },
    ],
  },

  glimmerglass_lake: {
    id: 'glimmerglass_lake',
    name: 'Glimmerglass Lake',
    subtitle: 'Mirror of Memories',
    description:
      'A vast frozen lake surrounded by frost-rimmed cliffs, a cozy fishing hut, skating ice, and starlight mirrors.',
    fragment: 'memories',
    ambientColor: '#162544',
    width: 18,
    height: 18,
    spawn: { tx: 8, ty: 3 },
    tiles: lakeTiles,
    npcs: [
      {
        id: 'pippin',
        name: 'Pippin',
        role: 'Lake Skater & Angler',
        spriteKey: 'npc_pippin',
        tx: 11,
        ty: 7,
        defaultDialogueId: 'pippin_intro',
      },
    ],
    props: [
      {
        id: 'l_hut',
        type: 'fishing_hut',
        tx: 13,
        ty: 3,
        solid: true,
        label: 'Glimmerglass Fishing Hut',
      },
      {
        id: 'l_mirror_1',
        type: 'ice_mirror',
        tx: 8,
        ty: 8,
        solid: true,
        label: 'Central Frost Mirror (Memories Puzzle)',
        interactType: 'puzzle',
        puzzleId: 'mirrors_memories',
      },
      {
        id: 'l_mirror_2',
        type: 'ice_mirror',
        tx: 5,
        ty: 9,
        solid: true,
        label: 'West Frost Mirror',
        interactType: 'puzzle',
        puzzleId: 'mirrors_memories',
      },
      {
        id: 'l_mirror_3',
        type: 'ice_mirror',
        tx: 12,
        ty: 9,
        solid: true,
        label: 'East Frost Mirror',
        interactType: 'puzzle',
        puzzleId: 'mirrors_memories',
      },
      {
        id: 'l_pier',
        type: 'fishing_pier',
        tx: 9,
        ty: 12,
        solid: false,
        label: 'Fishing Spot (Cast Line)',
        interactType: 'fish',
        puzzleId: 'fishing',
      },
      {
        id: 'l_mailbox',
        type: 'mailbox',
        tx: 12,
        ty: 4,
        solid: true,
        label: "Fisherman's Logbook",
        interactType: 'mailbox',
        loreId: 'lore_lake_mirrors',
      },
      {
        id: 'l_chest_1',
        type: 'chest',
        tx: 2,
        ty: 13,
        solid: true,
        label: 'Ice Cave Chest',
        interactType: 'chest',
        lootItemId: 'keepsake_locket',
        lootCoins: 50,
      },
      {
        id: 'l_keep_1',
        type: 'keepsake_sparkle',
        tx: 15,
        ty: 11,
        solid: false,
        label: 'Glittering Silverflake Wool',
        interactType: 'collectible',
        lootItemId: 'silver_wool',
      },
      { id: 'l_lamp_1', type: 'lamp', tx: 7, ty: 4, solid: true },
      { id: 'l_pine_1', type: 'pine_snow', tx: 2, ty: 2, solid: true },
      { id: 'l_pine_2', type: 'pine_lights', tx: 15, ty: 2, solid: true },
      {
        id: 'portal_lake_to_village',
        type: 'portal_arch',
        tx: 8,
        ty: 1,
        solid: false,
        label: 'Return to Frostfall Village',
        interactType: 'portal',
        targetRegion: 'frostfall_village',
        targetSpawn: { tx: 8, ty: 14 },
      },
    ],
  },

  snowpeak_mountain: {
    id: 'snowpeak_mountain',
    name: 'Snowpeak Mountain',
    subtitle: 'Observatory of Hope',
    description:
      'High above the winter clouds stands Old Barnaby’s stone observatory, overlooking endless aurora skies.',
    fragment: 'hope',
    ambientColor: '#1d1b3f',
    width: 18,
    height: 18,
    spawn: { tx: 8, ty: 14 },
    tiles: mountainTiles,
    npcs: [
      {
        id: 'barnaby',
        name: 'Old Barnaby',
        role: 'Mountain Astronomer',
        spriteKey: 'npc_barnaby',
        tx: 10,
        ty: 7,
        defaultDialogueId: 'barnaby_intro',
      },
    ],
    props: [
      {
        id: 'm_observatory',
        type: 'observatory',
        tx: 5,
        ty: 4,
        solid: true,
        label: 'Snowpeak Observatory',
      },
      {
        id: 'm_star_dial',
        type: 'star_dial',
        tx: 8,
        ty: 6,
        solid: true,
        label: 'Constellation Star Dial (Hope Puzzle)',
        interactType: 'puzzle',
        puzzleId: 'constellation_hope',
      },
      {
        id: 'm_mailbox',
        type: 'mailbox',
        tx: 11,
        ty: 6,
        solid: true,
        label: "Barnaby's Star Charts",
        interactType: 'mailbox',
        loreId: 'lore_observatory_notes',
      },
      {
        id: 'm_chest_1',
        type: 'chest',
        tx: 13,
        ty: 12,
        solid: true,
        label: 'Summit Brass Chest',
        interactType: 'chest',
        lootItemId: 'brass_cog',
        lootCoins: 60,
      },
      {
        id: 'm_keep_1',
        type: 'keepsake_sparkle',
        tx: 4,
        ty: 11,
        solid: false,
        label: 'Lost Golden Bell',
        interactType: 'collectible',
        lootItemId: 'golden_sleigh_bell',
      },
      { id: 'm_lamp_1', type: 'lamp', tx: 7, ty: 9, solid: true },
      { id: 'm_pine_1', type: 'pine_snow', tx: 4, ty: 13, solid: true },
      { id: 'm_pine_2', type: 'pine_lights', tx: 13, ty: 5, solid: true },
      {
        id: 'portal_mountain_to_village',
        type: 'portal_arch',
        tx: 8,
        ty: 16,
        solid: false,
        label: 'Descend to Frostfall Village',
        interactType: 'portal',
        targetRegion: 'frostfall_village',
        targetSpawn: { tx: 8, ty: 3 },
      },
      {
        id: 'portal_mountain_to_workshop',
        type: 'portal_arch',
        tx: 16,
        ty: 8,
        solid: false,
        label: 'Ridge Path to The Old Workshop',
        interactType: 'portal',
        targetRegion: 'old_workshop',
        targetSpawn: { tx: 4, ty: 14 },
        requiresFlag: 'workshop_unlocked',
      },
    ],
  },

  old_workshop: {
    id: 'old_workshop',
    name: 'The Old Workshop',
    subtitle: 'Cradle of Kindness & Togetherness',
    description:
      'A forgotten timber-and-brass Christmas workshop filled with half-wrapped gifts, mechanical toys, and the hearth of the very first Everlight.',
    fragment: 'kindness',
    ambientColor: '#291a24',
    width: 18,
    height: 18,
    spawn: { tx: 4, ty: 14 },
    tiles: workshopTiles,
    npcs: [
      {
        id: 'pip',
        name: 'Pip',
        role: 'Clockwork Toymaker',
        spriteKey: 'npc_pip',
        tx: 10,
        ty: 10,
        defaultDialogueId: 'pip_intro',
      },
    ],
    props: [
      {
        id: 'o_workshop_facade',
        type: 'workshop_building',
        tx: 5,
        ty: 4,
        solid: true,
        label: 'First Everlight Toyloft',
      },
      {
        id: 'o_gear_machine',
        type: 'gear_machine',
        tx: 9,
        ty: 8,
        solid: true,
        label: 'Gift Engine & Gear Hearth (Kindness Puzzle)',
        interactType: 'puzzle',
        puzzleId: 'workshop_kindness',
      },
      {
        id: 'o_workbench',
        type: 'workbench',
        tx: 12,
        ty: 7,
        solid: true,
        label: 'Toymaker Crafting Bench',
        interactType: 'craft',
      },
      {
        id: 'o_hearth',
        type: 'hearth_fire',
        tx: 7,
        ty: 7,
        solid: true,
        label: 'Warm Workshop Hearth',
      },
      {
        id: 'o_mailbox',
        type: 'mailbox',
        tx: 6,
        ty: 11,
        solid: true,
        label: "Toymaker's Ledger",
        interactType: 'mailbox',
        loreId: 'lore_first_workshop',
      },
      {
        id: 'o_chest_1',
        type: 'chest',
        tx: 13,
        ty: 13,
        solid: true,
        label: 'Toychest of Wishes',
        interactType: 'chest',
        lootItemId: 'starlight_lantern',
        lootCoins: 75,
      },
      { id: 'o_gifts_1', type: 'gift_pile', tx: 11, ty: 11, solid: false },
      { id: 'o_gifts_2', type: 'gift_pile', tx: 7, ty: 12, solid: false },
      {
        id: 'portal_workshop_to_village',
        type: 'portal_arch',
        tx: 3,
        ty: 15,
        solid: false,
        label: 'Return to Frostfall Village',
        interactType: 'portal',
        targetRegion: 'frostfall_village',
        targetSpawn: { tx: 14, ty: 5 },
      },
    ],
  },
};
