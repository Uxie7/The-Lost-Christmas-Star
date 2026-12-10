import { DialogueNode } from '../types/game';

export const CHARACTER_BIOS: Record<
  string,
  { name: string; role: string; region: string; bio: string; favoriteGift: string }
> = {
  elder_rowan: {
    name: 'Elder Rowan',
    role: 'The Village Keeper',
    region: 'Frostfall Village',
    bio: 'Steward of the Everlight Pedestal for forty winters. Quietly carries guilt that the village drifted away from its oldest traditions.',
    favoriteGift: 'Pocket Starlight Lantern or Spiced Gingerbread Star',
  },
  mara: {
    name: 'Mara',
    role: 'Village Baker',
    region: 'Frostfall Village',
    bio: 'Warm-hearted baker whose cinnamon-spiced ovens keep Frostfall’s square smelling like home even during endless snow.',
    favoriteGift: 'Spiced Gingerbread Star or Peppermint Hot Cocoa',
  },
  lumi: {
    name: 'Lumi',
    role: 'Living Spark of the Everlight',
    region: 'Everfrost Companion',
    bio: 'A tiny, buoyant star fragment that remembers feelings better than words. Follows at your shoulder to light dark trails.',
    favoriteGift: 'Pocket Starlight Lantern',
  },
  niv: {
    name: 'Niv',
    role: 'Mischievous Snow Fox',
    region: 'Secret Passages',
    bio: 'A nimble silver-tipped fox who slips beneath snowdrifts and knows where old festival bells and brass keys were buried.',
    favoriteGift: 'Hand-Knit Mittens or Frostfin Trout',
  },
  sylvan: {
    name: 'Sylvan',
    role: 'Spirit of Whispering Woods',
    region: 'Whispering Woods',
    bio: 'An ancient woodland guardian whose memories shimmer inside singing mushrooms and glowing moss.',
    favoriteGift: 'Pocket Starlight Lantern or Aurora Ribbon Perch',
  },
  pippin: {
    name: 'Pippin',
    role: 'Lake Skater & Angler',
    region: 'Glimmerglass Lake',
    bio: 'An earnest scarf-wearing penguin who watches the frozen lake for the return of star reflections—and plump fish.',
    favoriteGift: 'Starlight Carp or Hand-Knit Mittens',
  },
  barnaby: {
    name: 'Old Barnaby',
    role: 'Mountain Astronomer',
    region: 'Snowpeak Mountain',
    bio: 'Caretaker of the cloud-top observatory. Still polishes his brass telescope every night waiting for the sky to answer.',
    favoriteGift: 'Peppermint Hot Cocoa or Starlight Carp',
  },
  pip: {
    name: 'Pip',
    role: 'Clockwork Toymaker',
    region: 'The Old Workshop',
    bio: 'A gentle wooden-and-brass automaton built by the original founders to wrap festival gifts and tend the first Everlight.',
    favoriteGift: 'Spiced Gingerbread Star',
  },
  snowy: {
    name: 'Snowy',
    role: 'Cheerful Living Snowman',
    region: 'Frostfall Village',
    bio: 'Brought to life by lingering Everlight magic. Dreams of holding a steaming mug of cocoa without melting.',
    favoriteGift: 'Peppermint Hot Cocoa or Hand-Knit Mittens',
  },
};

export const DIALOGUES: Record<string, DialogueNode> = {
  // ELDER ROWAN
  elder_rowan_intro: {
    id: 'elder_rowan_intro',
    speakerId: 'elder_rowan',
    speakerName: 'Elder Rowan',
    speakerRole: 'The Village Keeper',
    text: 'Ah, a wanderer arriving through the storm... Look at our square. The Everlight vanished from atop the festival tree, and every lantern in Frostfall has grown dim.',
    choices: [
      { label: 'Who could have taken the star?', nextNodeId: 'elder_rowan_theft' },
      { label: 'Tell me about the five ancient wishes.', nextNodeId: 'elder_rowan_wishes' },
      {
        label: 'I have gathered fragments. How do I open The Old Workshop?',
        nextNodeId: 'elder_rowan_workshop',
      },
      { label: 'I will bring the Everlight back.', nextNodeId: 'elder_rowan_accept', action: { type: 'advance_quest', questId: 'main_missing_star', stepIndex: 1 } },
    ],
  },
  elder_rowan_theft: {
    id: 'elder_rowan_theft',
    speakerId: 'elder_rowan',
    speakerName: 'Elder Rowan',
    speakerRole: 'The Village Keeper',
    text: 'At first I swore a thief slipped in under cover of the blizzard. Yet no footprints crossed the snow—only five trails of fading sparks drifting toward the woods, the lake, the peak, and the old workshop.',
    choices: [
      { label: 'The storm scattered the fragments?', nextNodeId: 'elder_rowan_wishes' },
      { label: 'I’ll search Everfrost for them.', nextNodeId: 'elder_rowan_accept', action: { type: 'advance_quest', questId: 'main_missing_star', stepIndex: 1 } },
    ],
  },
  elder_rowan_wishes: {
    id: 'elder_rowan_wishes',
    speakerId: 'elder_rowan',
    speakerName: 'Elder Rowan',
    speakerRole: 'The Village Keeper',
    text: 'The Everlight was born from Wonder, Kindness, Memories, Hope, and Togetherness. In truth... folks grew busy and stopped gathering at the lake or visiting the woods. Perhaps the star didn’t just vanish—it grew tired.',
    choices: [
      { label: 'Then helping Everfrost will heal it.', nextNodeId: 'elder_rowan_accept', action: { type: 'advance_quest', questId: 'main_missing_star', stepIndex: 1 } },
    ],
  },
  elder_rowan_workshop: {
    id: 'elder_rowan_workshop',
    speakerId: 'elder_rowan',
    speakerName: 'Elder Rowan',
    speakerRole: 'The Village Keeper',
    text: 'The Old Workshop northeast of the village has been locked for years. Niv the snow fox buried my spare brass key somewhere, though the gate also responds once two Everlight fragments shine together.',
    choices: [
      { label: 'Thank you, Elder Rowan.', action: { type: 'close' } },
    ],
  },
  elder_rowan_accept: {
    id: 'elder_rowan_accept',
    speakerId: 'elder_rowan',
    speakerName: 'Elder Rowan',
    speakerRole: 'The Village Keeper',
    text: 'Bless your kind heart. Speak with Lumi—that little floating spark refuses to leave the square—and visit Mara’s Bakery for supplies. May the snow guide your steps.',
    choices: [
      { label: 'I’m ready to explore.', action: { type: 'close' } },
    ],
  },
  elder_rowan_ready_restore: {
    id: 'elder_rowan_ready_restore',
    speakerId: 'elder_rowan',
    speakerName: 'Elder Rowan',
    speakerRole: 'The Village Keeper',
    text: 'Incredible... all five ancient wishes shimmer inside your lantern! Step up to the Everlight Tree in the center of Frostfall Square, or let us rekindle it right now!',
    choices: [
      {
        label: 'Rekindle The Everlight together!',
        nextNodeId: 'elder_rowan_restored',
        action: { type: 'restore_everlight' },
      },
      { label: 'Let me explore a little longer first.', action: { type: 'close' } },
    ],
  },
  elder_rowan_restored: {
    id: 'elder_rowan_restored',
    speakerId: 'elder_rowan',
    speakerName: 'Elder Rowan',
    speakerRole: 'The Village Keeper',
    text: 'Look at the sky! The Everlight shines brighter than ever—not because of old stone, but because you reminded every soul in Everfrost what it means to care for one another.',
    choices: [
      { label: 'Happy Winter Festival, Elder Rowan!', action: { type: 'close' } },
    ],
  },

  // LUMI
  lumi_intro: {
    id: 'lumi_intro',
    speakerId: 'lumi',
    speakerName: 'Lumi',
    speakerRole: 'Living Spark of the Everlight',
    text: '*Chimes softly like tiny silver bells!* Oh! You can actually hear me! Ever since the blizzard scattered the five wishes, everyone else only sees a flicker. Let me float beside you—together we’ll find Wonder, Memories, Hope, Kindness, and Togetherness!',
    choices: [
      {
        label: 'Glad to have you as my guide, Lumi!',
        nextNodeId: 'lumi_advice',
        action: { type: 'advance_quest', questId: 'main_missing_star', stepIndex: 2 },
      },
    ],
  },
  lumi_advice: {
    id: 'lumi_advice',
    speakerId: 'lumi',
    speakerName: 'Lumi',
    speakerRole: 'Living Spark of the Everlight',
    text: 'I feel the strongest pull toward Whispering Woods to the west and Glimmerglass Lake to the south! Whenever you see glowing mushrooms, frost mirrors, or star dials, I’ll hum when you’re close!',
    choices: [
      { label: 'Let’s go!', action: { type: 'close' } },
    ],
  },

  // MARA
  mara_intro: {
    id: 'mara_intro',
    speakerId: 'mara',
    speakerName: 'Mara',
    speakerRole: 'Village Baker',
    text: 'Welcome in from the frost, dear! Nothing beats fresh cinnamon and warm cocoa when the snow won’t quit. Need provisions, a crafting oven, or a little village gossip?',
    choices: [
      { label: 'Browse Bakery & Market Shop', action: { type: 'open_shop' } },
      { label: 'Use Bakery Oven & Crafting Bench', action: { type: 'open_craft' } },
      {
        label: 'How can I help around the bakery?',
        nextNodeId: 'mara_quest_offer',
        requiresQuest: { questId: 'side_mara_spices', status: 'locked' },
      },
      {
        label: 'I baked a Spiced Gingerbread Star for you!',
        nextNodeId: 'mara_quest_done',
        requiresItemId: 'gingerbread_star',
        requiresQuest: { questId: 'side_mara_spices', status: 'active' },
      },
      { label: 'Any gossip about the villagers?', nextNodeId: 'mara_gossip' },
      { label: 'See you soon, Mara.', action: { type: 'close' } },
    ],
  },
  mara_quest_offer: {
    id: 'mara_quest_offer',
    speakerId: 'mara',
    speakerName: 'Mara',
    speakerRole: 'Village Baker',
    text: 'Oh, bless you! If you gather a Sweet Frostberry and a Cinnamon Pinecone around the village or woods, craft a Spiced Gingerbread Star at my bench and bring me one—we’ll share it with the whole square!',
    choices: [
      {
        label: 'I’ll craft a Gingerbread Star for you!',
        action: { type: 'start_quest', questId: 'side_mara_spices' },
      },
    ],
  },
  mara_quest_done: {
    id: 'mara_quest_done',
    speakerId: 'mara',
    speakerName: 'Mara',
    speakerRole: 'Village Baker',
    text: 'Mmm, smell that nutmeg and star-anise! You’ve got a baker’s touch! Take this steaming Peppermint Hot Cocoa and some Starcoins—Snowy outside has been eyeing cocoa all morning.',
    choices: [
      {
        label: 'Happy to help!',
        action: { type: 'complete_quest', questId: 'side_mara_spices' },
      },
    ],
  },
  mara_gossip: {
    id: 'mara_gossip',
    speakerId: 'mara',
    speakerName: 'Mara',
    speakerRole: 'Village Baker',
    text: 'Between you and me, Elder Rowan hasn’t slept since the festival, Barnaby still waits up on Snowpeak for someone to fix his star dial, and that cheeky fox Niv has been hoarding shiny brass keys!',
    choices: [
      { label: 'Good to know—thanks, Mara!', nextNodeId: 'mara_intro' },
    ],
  },

  // NIV
  niv_intro: {
    id: 'niv_intro',
    speakerId: 'niv',
    speakerName: 'Niv',
    speakerRole: 'Mischievous Snow Fox',
    text: '*Yip!* Careful where you step, two-legs! I know every hollow pine and frost burrow in Everfrost. Why should I share my secret Workshop Key with a stranger?',
    choices: [
      {
        label: 'Start Fox Trail deal (ask what Niv wants)',
        nextNodeId: 'niv_quest_offer',
        requiresQuest: { questId: 'side_niv_passages', status: 'locked' },
      },
      {
        label: 'Offer Hand-Knit Mittens to keep your paws warm',
        nextNodeId: 'niv_quest_complete_mittens',
        requiresItemId: 'cozy_knit_gift',
        requiresQuest: { questId: 'side_niv_passages', status: 'active' },
      },
      {
        label: 'Offer a fresh Frostfin Trout',
        nextNodeId: 'niv_quest_complete_fish',
        requiresItemId: 'frostfin_trout',
        requiresQuest: { questId: 'side_niv_passages', status: 'active' },
      },
      { label: 'Where do the secret paths lead?', nextNodeId: 'niv_secrets' },
      { label: 'Catch you later, fox.', action: { type: 'close' } },
    ],
  },
  niv_quest_offer: {
    id: 'niv_quest_offer',
    speakerId: 'niv',
    speakerName: 'Niv',
    speakerRole: 'Mischievous Snow Fox',
    text: 'Hmm! Bring me either cozy Hand-Knit Mittens (my paws are freezing!) or a plump Frostfin Trout from Glimmerglass Lake, and I’ll hand over the shiny Workshop Brass Key I "borrowed"!',
    choices: [
      { label: 'Deal! I’ll be back with a gift.', action: { type: 'start_quest', questId: 'side_niv_passages' } },
    ],
  },
  niv_quest_complete_mittens: {
    id: 'niv_quest_complete_mittens',
    speakerId: 'niv',
    speakerName: 'Niv',
    speakerRole: 'Mischievous Snow Fox',
    text: '*Happy fox chirps!* Oh, these wool mittens are SO soft! A deal’s a deal—here’s the Workshop Brass Key! Check the north trail in Whispering Woods too—it climbs straight up to Snowpeak!',
    choices: [
      { label: 'Thanks, Niv!', action: { type: 'complete_quest', questId: 'side_niv_passages' } },
    ],
  },
  niv_quest_complete_fish: {
    id: 'niv_quest_complete_fish',
    speakerId: 'niv',
    speakerName: 'Niv',
    speakerRole: 'Mischievous Snow Fox',
    text: '*Crunch!* Best winter trout I’ve ever tasted! Here’s the Workshop Brass Key, wanderer. Also check the hidden north trail in Whispering Woods for a shortcut to Snowpeak!',
    choices: [
      { label: 'Thanks, Niv!', action: { type: 'complete_quest', questId: 'side_niv_passages' } },
    ],
  },
  niv_secrets: {
    id: 'niv_secrets',
    speakerId: 'niv',
    speakerName: 'Niv',
    speakerRole: 'Mischievous Snow Fox',
    text: 'Look for swirling frost burrows near pine trees! And in Whispering Woods, the singing mushrooms always echo from Sky Blue -> Berry Red -> Sun Gold -> Deep Violet!',
    choices: [
      { label: 'Remembering that order! Thanks!', action: { type: 'close' } },
    ],
  },

  // SYLVAN (Whispering Woods)
  sylvan_intro: {
    id: 'sylvan_intro',
    speakerId: 'sylvan',
    speakerName: 'Sylvan',
    speakerRole: 'Spirit of Whispering Woods',
    text: 'Hush... footsteps in the snow... Who comes to the quiet pines? Without the Everlight, my memories drift like mist. I cannot even recall the four-note mushroom song of Wonder.',
    choices: [
      {
        label: 'Let’s harmonize the Singing Mushrooms together!',
        action: { type: 'open_puzzle', puzzleId: 'mushrooms_wonder' },
      },
      { label: 'Any clue to the melody?', nextNodeId: 'sylvan_clue' },
      { label: 'Farewell for now, Spirit.', action: { type: 'close' } },
    ],
  },
  sylvan_clue: {
    id: 'sylvan_clue',
    speakerId: 'sylvan',
    speakerName: 'Sylvan',
    speakerRole: 'Spirit of Whispering Woods',
    text: 'Think of a winter dawn above the forest: first the Sky Blue frost, then Berry Red warmth, then Sun Gold light, and finally Deep Violet twilight.',
    choices: [
      {
        label: 'Let’s play the melody now!',
        action: { type: 'open_puzzle', puzzleId: 'mushrooms_wonder' },
      },
      { label: 'I’ll look around the woods first.', action: { type: 'close' } },
    ],
  },
  sylvan_solved: {
    id: 'sylvan_solved',
    speakerId: 'sylvan',
    speakerName: 'Sylvan',
    speakerRole: 'Spirit of Whispering Woods',
    text: 'The music... I remember children laughing beneath glowing lanterns! The Fragment of Wonder rests safely with you now, traveler.',
    choices: [{ label: 'The woods feel warmer already.', action: { type: 'close' } }],
  },

  // PIPPIN (Glimmerglass Lake)
  pippin_intro: {
    id: 'pippin_intro',
    speakerId: 'pippin',
    speakerName: 'Pippin',
    speakerRole: 'Lake Skater & Angler',
    text: '*Waddles excitedly!* Hey there, friend! Glimmerglass used to mirror the whole Milky Way, but ever since folks stopped skating here, fog froze over the Prism Mirrors!',
    choices: [
      {
        label: 'Help align the Ice Mirror Prisms!',
        action: { type: 'open_puzzle', puzzleId: 'mirrors_memories' },
      },
      {
        label: 'Cast a fishing line from the pier',
        action: { type: 'open_puzzle', puzzleId: 'fishing' },
      },
      {
        label: 'Do you need a special fish from the lake?',
        nextNodeId: 'pippin_quest_offer',
        requiresQuest: { questId: 'side_angler', status: 'locked' },
      },
      {
        label: 'I caught a Starlight Carp for you!',
        nextNodeId: 'pippin_quest_done',
        requiresItemId: 'starlight_carp',
        requiresQuest: { questId: 'side_angler', status: 'active' },
      },
      { label: 'See you on the ice!', action: { type: 'close' } },
    ],
  },
  pippin_quest_offer: {
    id: 'pippin_quest_offer',
    speakerId: 'pippin',
    speakerName: 'Pippin',
    speakerRole: 'Lake Skater & Angler',
    text: 'Oh boy, yes! A golden Starlight Carp swims near the fishing pier. Catch one and bring it to me, and I’ll trade you my prized Pocket Starlight Lantern!',
    choices: [
      { label: 'I’ll try my luck at the pier!', action: { type: 'start_quest', questId: 'side_angler' } },
    ],
  },
  pippin_quest_done: {
    id: 'pippin_quest_done',
    speakerId: 'pippin',
    speakerName: 'Pippin',
    speakerRole: 'Lake Skater & Angler',
    text: 'WHOA! Look at those shimmering scales! You’re the finest angler in Everfrost! Here—my Pocket Starlight Lantern and 80 Starcoins, just as promised!',
    choices: [
      { label: 'Enjoy the feast, Pippin!', action: { type: 'complete_quest', questId: 'side_angler' } },
    ],
  },

  // BARNABY (Snowpeak Mountain)
  barnaby_intro: {
    id: 'barnaby_intro',
    speakerId: 'barnaby',
    speakerName: 'Old Barnaby',
    speakerRole: 'Mountain Astronomer',
    text: 'Careful on the high bridges, young wanderer! Up here above the clouds, my brass Constellation Dial froze the night the Everlight dimmed. Without it, the sky forgets where to send the aurora.',
    choices: [
      {
        label: 'Restore the Constellation Star Dial',
        action: { type: 'open_puzzle', puzzleId: 'constellation_hope' },
      },
      { label: 'What happened on the night of the festival?', nextNodeId: 'barnaby_lore' },
      { label: 'Stay warm, Barnaby.', action: { type: 'close' } },
    ],
  },
  barnaby_lore: {
    id: 'barnaby_lore',
    speakerId: 'barnaby',
    speakerName: 'Old Barnaby',
    speakerRole: 'Mountain Astronomer',
    text: 'Through my lens, I saw no thief—only five threads of light bowing down as if the village’s own wishes had grown lonely. Aligning the four northern stars will rekindle Hope.',
    choices: [
      { label: 'Let’s align the stars now.', action: { type: 'open_puzzle', puzzleId: 'constellation_hope' } },
      { label: 'I’ll explore the ridge first.', action: { type: 'close' } },
    ],
  },

  // PIP (The Old Workshop)
  pip_intro: {
    id: 'pip_intro',
    speakerId: 'pip',
    speakerName: 'Pip',
    speakerRole: 'Clockwork Toymaker',
    text: '*Click-whirr!* A visitor! Dust has settled on the workbenches since the village stopped sending gift orders. Look—the First Everlight Blueprints are still here, waiting for the Gear Hearth to turn!',
    choices: [
      {
        label: 'Repair & ignite the Toymaker’s Gear Hearth',
        action: { type: 'open_puzzle', puzzleId: 'workshop_kindness' },
      },
      { label: 'What is the truth about the First Everlight?', nextNodeId: 'pip_truth' },
      { label: 'Catch you in a moment, Pip.', action: { type: 'close' } },
    ],
  },
  pip_truth: {
    id: 'pip_truth',
    speakerId: 'pip',
    speakerName: 'Pip',
    speakerRole: 'Clockwork Toymaker',
    text: 'The First Everlight wasn’t mined from mountains! Long ago, every time villagers wrapped a present without expecting anything back, or shared a hearth together, its flame grew brighter. Help me restart this engine and you’ll see!',
    choices: [
      { label: 'Let’s restart the workshop engine!', action: { type: 'open_puzzle', puzzleId: 'workshop_kindness' } },
    ],
  },

  // SNOWY (Snowman)
  snowy_intro: {
    id: 'snowy_intro',
    speakerId: 'snowy',
    speakerName: 'Snowy',
    speakerRole: 'Cheerful Living Snowman',
    text: '*Jingles scarf!* Brrr-illiant day, isn’t it? Wait—not too warm, I hope! Everyone looks so glum without the big star. Know what smells like pure Christmas magic?',
    choices: [
      {
        label: 'What’s that, Snowy?',
        nextNodeId: 'snowy_quest_offer',
        requiresQuest: { questId: 'side_snowman_cocoa', status: 'locked' },
      },
      {
        label: 'Here’s a steaming mug of Peppermint Hot Cocoa!',
        nextNodeId: 'snowy_quest_done',
        requiresItemId: 'hot_cocoa',
        requiresQuest: { questId: 'side_snowman_cocoa', status: 'active' },
      },
      { label: 'Keep smiling, Snowy!', action: { type: 'close' } },
    ],
  },
  snowy_quest_offer: {
    id: 'snowy_quest_offer',
    speakerId: 'snowy',
    speakerName: 'Snowy',
    speakerRole: 'Cheerful Living Snowman',
    text: 'Peppermint Hot Cocoa! I can’t drink it, obviously, but holding a warm mug in my mittens makes me feel part of the village! Could you bring me one?',
    choices: [
      { label: 'I’ll find you some Hot Cocoa!', action: { type: 'start_quest', questId: 'side_snowman_cocoa' } },
    ],
  },
  snowy_quest_done: {
    id: 'snowy_quest_done',
    speakerId: 'snowy',
    speakerName: 'Snowy',
    speakerRole: 'Cheerful Living Snowman',
    text: '*Sniffs happily!* Minty, chocolatey perfection! Here—I found this shiny Golden Sleigh Bell inside my snowdrift earlier. Take it with my gratitude!',
    choices: [
      { label: 'Enjoy the cocoa aroma, Snowy!', action: { type: 'complete_quest', questId: 'side_snowman_cocoa' } },
    ],
  },
};
