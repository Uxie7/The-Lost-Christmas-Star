export type RegionId =
  | 'frostfall_village'
  | 'whispering_woods'
  | 'glimmerglass_lake'
  | 'snowpeak_mountain'
  | 'old_workshop';

export type FragmentId =
  | 'wonder'
  | 'memories'
  | 'hope'
  | 'kindness'
  | 'togetherness';

export type ItemCategory = 'quest' | 'ingredient' | 'gift' | 'fish' | 'keepsake';

export interface GameItem {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  value: number;
  iconColor: string;
  accentColor: string;
  symbol: 'star' | 'cookie' | 'berry' | 'mug' | 'fish' | 'bell' | 'gear' | 'scarf' | 'lantern' | 'crystal' | 'letter' | 'feather';
  giftHearts?: number;
  favoriteOf?: string[];
}

export interface CraftingRecipe {
  id: string;
  resultItemId: string;
  resultQuantity: number;
  ingredients: { itemId: string; quantity: number }[];
  unlockedByDefault: boolean;
  description: string;
}

export interface WardrobeItem {
  id: string;
  slot: 'hat' | 'coat' | 'scarf' | 'boots';
  name: string;
  primaryColor: string;
  secondaryColor: string;
  unlockedByDefault: boolean;
  price: number;
  description: string;
}

export interface WardrobeSelection {
  hat: string;
  coat: string;
  scarf: string;
  boots: string;
}

export interface QuestStep {
  id: string;
  description: string;
}

export interface QuestDefinition {
  id: string;
  title: string;
  type: 'main' | 'side';
  region: RegionId;
  giverId: string;
  summary: string;
  steps: QuestStep[];
  rewardCoins: number;
  rewardItemId?: string;
}

export interface QuestProgress {
  status: 'locked' | 'active' | 'completed';
  currentStepIndex: number;
}

export interface DialogueChoice {
  label: string;
  nextNodeId?: string;
  action?:
    | { type: 'open_shop' }
    | { type: 'open_craft' }
    | { type: 'open_puzzle'; puzzleId: PuzzleId }
    | { type: 'give_item'; itemId: string; quantity?: number }
    | { type: 'advance_quest'; questId: string; stepIndex?: number }
    | { type: 'complete_quest'; questId: string }
    | { type: 'start_quest'; questId: string }
    | { type: 'rest_inn' }
    | { type: 'unlock_region'; regionId: RegionId }
    | { type: 'restore_everlight' }
    | { type: 'close' };
  requiresItemId?: string;
  requiresQuest?: { questId: string; status: 'locked' | 'active' | 'completed'; stepIndex?: number };
  requiresFragmentCount?: number;
}

export interface DialogueNode {
  id: string;
  speakerId: string;
  speakerName: string;
  speakerRole: string;
  text: string;
  choices: DialogueChoice[];
}

export type TileType =
  | 'snow'
  | 'cobble'
  | 'wood_path'
  | 'ice'
  | 'water'
  | 'forest_moss'
  | 'workshop_floor'
  | 'stone_bridge'
  | 'glow_tile'
  | 'dark_snow';

export type PropType =
  | 'bakery'
  | 'keepers_hall'
  | 'inn'
  | 'cottage_west'
  | 'cottage_east'
  | 'cottage_south'
  | 'cottage_north'
  | 'market_red'
  | 'market_green'
  | 'everlight_tree'
  | 'observatory'
  | 'workshop_building'
  | 'woodland_cottage'
  | 'fishing_hut'
  | 'pine_snow'
  | 'pine_lights'
  | 'pine_enchanted'
  | 'pine_grove'
  | 'lamp'
  | 'fence'
  | 'fence_2'
  | 'picket_fence'
  | 'stone_wall'
  | 'well'
  | 'log_stack'
  | 'barrel'
  | 'crates'
  | 'sack'
  | 'wagon'
  | 'bush'
  | 'holly_bush'
  | 'rocks'
  | 'stump'
  | 'snow_pile'
  | 'signpost'
  | 'bridge'
  | 'mailbox'
  | 'snowman'
  | 'gift_pile'
  | 'gift_green'
  | 'chest'
  | 'mushroom_red'
  | 'mushroom_blue'
  | 'mushroom_gold'
  | 'mushroom_violet'
  | 'ice_mirror'
  | 'star_dial'
  | 'gear_machine'
  | 'workbench'
  | 'fishing_pier'
  | 'portal_arch'
  | 'fox_burrow'
  | 'keepsake_sparkle'
  | 'hearth_fire'
  | 'bench';

export interface MapProp {
  id: string;
  type: PropType;
  tx: number;
  ty: number;
  solid: boolean;
  label?: string;
  interactType?:
    | 'npc'
    | 'chest'
    | 'portal'
    | 'shop'
    | 'craft'
    | 'fish'
    | 'puzzle'
    | 'mailbox'
    | 'collectible'
    | 'rest'
    | 'everlight_pedestal';
  targetId?: string;
  targetRegion?: RegionId;
  targetSpawn?: { tx: number; ty: number };
  lootItemId?: string;
  lootCoins?: number;
  loreId?: string;
  puzzleId?: PuzzleId;
  requiresFlag?: string;
}

export interface MapNPC {
  id: string;
  name: string;
  role: string;
  spriteKey: string;
  tx: number;
  ty: number;
  patrolRadius?: number;
  defaultDialogueId: string;
}

export interface RegionDefinition {
  id: RegionId;
  name: string;
  subtitle: string;
  description: string;
  fragment?: FragmentId;
  ambientColor: string;
  width: number;
  height: number;
  spawn: { tx: number; ty: number };
  tiles: TileType[][];
  props: MapProp[];
  npcs: MapNPC[];
}

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
export type WeatherType = 'snow' | 'flurry' | 'clear' | 'aurora';
export type PuzzleId =
  | 'fishing'
  | 'mushrooms_wonder'
  | 'mirrors_memories'
  | 'constellation_hope'
  | 'workshop_kindness';

export interface JournalLoreEntry {
  id: string;
  title: string;
  region: RegionId;
  author: string;
  content: string;
}

export interface GameSaveState {
  version: number;
  savedAt: string;
  playerName: string;
  currentRegion: RegionId;
  playerTile: { tx: number; ty: number };
  starcoins: number;
  inventory: Record<string, number>;
  wardrobe: WardrobeSelection;
  unlockedWardrobe: string[];
  quests: Record<string, QuestProgress>;
  relationships: Record<string, number>;
  collectedFragments: FragmentId[];
  openedChests: string[];
  collectedKeepsakes: string[];
  discoveredRegions: RegionId[];
  metCharacters: string[];
  discoveredLore: string[];
  caughtFish: string[];
  unlockedRegions: RegionId[];
  solvedPuzzles: PuzzleId[];
  flags: Record<string, boolean>;
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  dayCount: number;
  everlightRestored: boolean;
}

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  showTouchControls: boolean;
  dayNightSpeed: 'normal' | 'paused';
}
