import { JournalLoreEntry, QuestDefinition } from '../types/game';

export const QUESTS: Record<string, QuestDefinition> = {
  main_missing_star: {
    id: 'main_missing_star',
    title: 'The Missing Star',
    type: 'main',
    region: 'frostfall_village',
    giverId: 'elder_rowan',
    summary:
      'The Everlight vanished on the night of the Winter Festival. Speak with Elder Rowan in Frostfall Square and learn how to rekindle the five ancient wishes.',
    steps: [
      { id: 'talk_rowan', description: 'Speak with Elder Rowan beside the dimmed Everlight Tree.' },
      { id: 'talk_lumi', description: 'Check on Lumi, the tiny living spark fluttering nearby.' },
      { id: 'gather_fragments', description: 'Recover all 5 Fragments of the Everlight across Everfrost.' },
      { id: 'restore_pedestal', description: 'Return to the Frostfall Square Tree to rekindle The Everlight.' },
    ],
    rewardCoins: 150,
  },
  main_wonder: {
    id: 'main_wonder',
    title: 'Songs of the Whispering Woods',
    type: 'main',
    region: 'whispering_woods',
    giverId: 'sylvan',
    summary:
      'The lonely forest spirit Sylvan has forgotten the old woodland melody. Help restore their memories to recover the Fragment of Wonder.',
    steps: [
      { id: 'enter_woods', description: 'Journey west from Frostfall Village into Whispering Woods.' },
      { id: 'solve_mushrooms', description: 'Speak with Sylvan and harmonize the 4 Singing Mushrooms.' },
    ],
    rewardCoins: 75,
    rewardItemId: 'fragment_wonder',
  },
  main_memories: {
    id: 'main_memories',
    title: 'Reflections of Glimmerglass',
    type: 'main',
    region: 'glimmerglass_lake',
    giverId: 'pippin',
    summary:
      'Glimmerglass Lake no longer reflects the stars. Align the three Frost Mirrors around the frozen shore to reclaim the Fragment of Memories.',
    steps: [
      { id: 'visit_lake', description: 'Travel south to Glimmerglass Lake and check the central ice mirror.' },
      { id: 'solve_mirrors', description: 'Align the Ice Mirror Prisms to reflect starlight across the lake.' },
    ],
    rewardCoins: 75,
    rewardItemId: 'fragment_memories',
  },
  main_hope: {
    id: 'main_hope',
    title: 'Constellations Above the Clouds',
    type: 'main',
    region: 'snowpeak_mountain',
    giverId: 'barnaby',
    summary:
      'Old Astronomer Barnaby’s observatory dial has fallen dark. Restore the winter constellations atop Snowpeak Mountain to recover the Fragment of Hope.',
    steps: [
      { id: 'reach_peak', description: 'Climb north to Snowpeak Mountain and speak with Barnaby.' },
      { id: 'solve_constellation', description: 'Align the Observatory Star Dial to restore the sky map.' },
    ],
    rewardCoins: 85,
    rewardItemId: 'fragment_hope',
  },
  main_workshop: {
    id: 'main_workshop',
    title: 'The First Everlight',
    type: 'main',
    region: 'old_workshop',
    giverId: 'pip',
    summary:
      'Unlock The Old Workshop northeast of the village and uncover why the Everlight truly faded, recovering the Fragments of Kindness and Togetherness.',
    steps: [
      { id: 'unlock_gate', description: 'Earn the Workshop Brass Key from Elder Rowan or gather 2 fragments.' },
      { id: 'solve_workshop', description: 'Restart the Toymaker’s Hearth & Gear Machine inside The Old Workshop.' },
    ],
    rewardCoins: 120,
    rewardItemId: 'fragment_kindness',
  },

  // Optional Side Quests
  side_mara_spices: {
    id: 'side_mara_spices',
    title: 'Mara’s Festival Gingerbread',
    type: 'side',
    region: 'frostfall_village',
    giverId: 'mara',
    summary:
      'Mara wants to bake warm gingerbread to lift the villagers’ spirits, and needs a fresh Spiced Gingerbread Star crafted or brought to her.',
    steps: [
      { id: 'talk_mara', description: 'Offer to help Mara at Frostfall Bakery.' },
      { id: 'deliver_cookie', description: 'Craft a Spiced Gingerbread Star and bring it to Mara.' },
    ],
    rewardCoins: 60,
    rewardItemId: 'hot_cocoa',
  },
  side_niv_passages: {
    id: 'side_niv_passages',
    title: 'Secret Trails of the Snow Fox',
    type: 'side',
    region: 'frostfall_village',
    giverId: 'niv',
    summary:
      'Niv the mischievous snow fox knows hidden shortcuts and buried bells. Befriend Niv with cozy mittens or a tasty fish!',
    steps: [
      { id: 'befriend_niv', description: 'Give Niv a gift (Frostfin Trout or Hand-Knit Mittens) to earn their trust.' },
    ],
    rewardCoins: 65,
    rewardItemId: 'workshop_key',
  },
  side_angler: {
    id: 'side_angler',
    title: 'Glimmerglass Winter Catch',
    type: 'side',
    region: 'glimmerglass_lake',
    giverId: 'pippin',
    summary:
      'Pippin the penguin dreams of tasting a rare Starlight Carp from the fishing pier at Glimmerglass Lake.',
    steps: [
      { id: 'catch_carp', description: 'Fish at the Glimmerglass Pier until you catch a Starlight Carp.' },
      { id: 'give_pippin', description: 'Bring the Starlight Carp to Pippin at the lake.' },
    ],
    rewardCoins: 80,
    rewardItemId: 'starlight_lantern',
  },
  side_snowman_cocoa: {
    id: 'side_snowman_cocoa',
    title: 'A Cup of Warmth (Somehow)',
    type: 'side',
    region: 'frostfall_village',
    giverId: 'snowy',
    summary:
      'Snowy the living snowman swears Peppermint Hot Cocoa smells like pure Christmas magic—even if he only holds the mug.',
    steps: [
      { id: 'bring_cocoa', description: 'Bring a Peppermint Hot Cocoa to Snowy in Frostfall Village.' },
    ],
    rewardCoins: 55,
    rewardItemId: 'golden_sleigh_bell',
  },
};

export const JOURNAL_LORE: JournalLoreEntry[] = [
  {
    id: 'lore_everlight_origin',
    title: 'Chronicle of the Five Wishes',
    region: 'frostfall_village',
    author: 'Elder Rowan',
    content:
      'Long before Frostfall’s cobblestones were laid, five travelers gathered beneath a bitter storm. Together they forged a lantern of Wonder, Kindness, Memories, Hope, and Togetherness—and it rose into the sky as the Everlight.',
  },
  {
    id: 'lore_woods_melody',
    title: 'The Singing Mycelium',
    region: 'whispering_woods',
    author: 'Sylvan’s Carved Bark',
    content:
      'When lanterns grew scarce, the glowing mushrooms of Whispering Woods remembered the lullabies sung by children. Follow Sky, Berry, Gold, and Violet in turn to wake the forest heart.',
  },
  {
    id: 'lore_lake_mirrors',
    title: 'Why the Lake Turned Foggy',
    region: 'glimmerglass_lake',
    author: 'Fisherman’s Log',
    content:
      'Glimmerglass only reflects the heavens when hearts gather on its ice to remember loved ones. When villagers stopped visiting the skating pond, mist settled over the mirrors.',
  },
  {
    id: 'lore_observatory_notes',
    title: 'Barnaby’s Star Chart',
    region: 'snowpeak_mountain',
    author: 'Astronomer Barnaby',
    content:
      'Each winter, the Great Bear, Crown, Lantern, and Dove align above Snowpeak. Without the Everlight’s pulse, the brass rings froze in place—waiting for a steady hand.',
  },
  {
    id: 'lore_first_workshop',
    title: 'Truth of the First Everlight',
    region: 'old_workshop',
    author: 'Old Toymaker’s Ledger',
    content:
      'Nobody ever stole the star. The Everlight is fed not by magic ore, but by people noticing one another—baking bread for neighbors, sharing a scarf, keeping old promises.',
  },
];
