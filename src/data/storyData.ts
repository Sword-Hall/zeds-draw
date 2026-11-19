import { StoryChapter, StoryHue, StoryRecord } from '@/types/story';

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'chapter-1',
    chapterNumber: 1,
    title: 'The Courtyard Garden',
    timeOfDay: 'Warm Afternoon',
    imageSrc: '/src/assets/images/scene_1_courtyard_garden_1795078342910.jpg',
    imageAlt:
      'Young Zayd in a cream tunic pouring water from a small wooden cup onto a tiny pomegranate sapling in a sunlit Medina courtyard while his mother watches warmly.',
    caption: 'Fig. 1 — Tending the tiny pomegranate sapling beside the courtyard wall.',
    paragraphs: [
      {
        id: 'c1-p1',
        text: 'The afternoon sun in Medina was warm, and little Zayd loved helping his mother water the small garden behind their courtyard. Mint leaves smelled sweet in the breeze, and a tiny pomegranate sapling stood near the stone wall.',
      },
      {
        id: 'c1-p2',
        text: '“Remember, Zayd,” his mother said gently as she handed him a small wooden cup of water, “even a tiny act of kindness is like planting a seed. You may not see the whole tree right away, but Allah sees every good thing you do.”',
      },
      {
        id: 'c1-p3',
        text: 'Zayd nodded, though he wasn’t quite sure what she meant.',
      },
    ],
    glossary: {
      term: 'Niyyah (Sincere Intention)',
      arabic: 'نِيَّة',
      pronunciation: 'nee-yah',
      meaning:
        'Doing a good deed quietly from the heart for the sake of Allah, even when the seed seems small.',
    },
  },
  {
    id: 'chapter-2',
    chapterNumber: 2,
    title: 'The Neighborhood Lane',
    timeOfDay: 'Mid-Afternoon',
    imageSrc: '/src/assets/images/scene_2_medina_lane_1795078344389.jpg',
    imageAlt:
      'Zayd carrying sweet dates down a sunlit stone lane in Medina, noticing an older boy named Tariq sitting near the edge of the path with a snapped sandal strap.',
    caption: 'Fig. 2 — Walking down the quiet lane with grandmother’s sweet dates.',
    paragraphs: [
      {
        id: 'c2-p1',
        text: 'Later that day, Zayd walked down to the neighborhood lane with a handful of dates his grandmother had given him for a snack. Near the edge of the path sat Tariq, an older boy whose sandal strap had snapped. Tariq was trying to hop home without hurting his foot, looking tired and frustrated.',
      },
      {
        id: 'c2-p2',
        text: 'Zayd paused. His stomach gave a little rumble—he really liked sweet dates. Still, he remembered the Prophet’s ﷺ teaching that helping a brother in need is a form of sadaqah (charity).',
        spokenText:
          'Zayd paused. His stomach gave a little rumble—he really liked sweet dates. Still, he remembered the Prophet’s, peace be upon him, teaching that helping a brother in need is a form of sadaqah, charity.',
      },
    ],
    glossary: {
      term: 'Sadaqah',
      arabic: 'صَدَقَة',
      pronunciation: 'sa-da-qah',
      meaning:
        'Voluntary charity and kindness. In Islam, sharing food, offering a steady shoulder, or helping someone in need are all forms of sadaqah.',
    },
  },
  {
    id: 'chapter-3',
    chapterNumber: 3,
    title: 'A Hand & Sweet Dates',
    timeOfDay: 'Afternoon Shade',
    imageSrc: '/src/assets/images/scene_3_sharing_dates_1795078344254.jpg',
    imageAlt:
      'Under a leafy shade tree by a wooden bench, Zayd smiles warmly as he shares sweet dates with Tariq and brings sturdy cord to mend his sandal.',
    caption: 'Fig. 3 — Sharing dates and sturdy cord beneath the shade tree.',
    paragraphs: [
      {
        id: 'c3-p1',
        text: '“Assalamu Alaikum, Tariq,” Zayd said, walking over. “Here, hold onto my shoulder while we get you to the bench by the shade tree. And take some dates—you look hungry.”',
        spokenText:
          'Assalamu Alaikum, Tariq, Zayd said, walking over. Here, hold onto my shoulder while we get you to the bench by the shade tree. And take some dates—you look hungry.',
      },
      {
        id: 'c3-p2',
        text: 'Tariq smiled warmly. “Wa Alaikum Assalam, Zayd. JazakAllah Khair! That helps a lot.”',
        spokenText:
          'Tariq smiled warmly. Wa Alaikum Assalam, Zayd. JazakAllah Khair! That helps a lot.',
      },
      {
        id: 'c3-p3',
        text: 'Together, they reached the shady bench. Zayd even fetched a small piece of sturdy cord from his house so Tariq could tie his sandal well enough to walk home safely.',
      },
    ],
    glossary: {
      term: 'Assalamu Alaikum & JazakAllah Khair',
      arabic: 'السَّلَامُ عَلَيْكُمْ · جَزَاكَ اللَّهُ خَيْرًا',
      pronunciation: 'as-sa-laa-mu a-lay-kum / ja-zaa-kal-laa-hu khay-ran',
      meaning:
        '“Peace be upon you” — the greeting of care — and “May Allah reward you with goodness,” the Islamic way of saying a heartfelt thank you.',
    },
  },
  {
    id: 'chapter-4',
    chapterNumber: 4,
    title: 'Dusk in the Courtyard',
    timeOfDay: 'Golden Sunset',
    imageSrc: '/src/assets/images/scene_4_dusk_sapling_1795078344613.jpg',
    imageAlt:
      'Zayd and his mother sitting near the stone wall in their courtyard as the sunset paints the Medina sky soft gold and rose behind the small green pomegranate sapling.',
    caption: 'Fig. 4 — Returning home as the sky turns soft gold and rose.',
    paragraphs: [
      {
        id: 'c4-p1',
        text: 'When Zayd returned to the courtyard, the sun was dipping low, painting the sky soft gold and rose. He looked at the little pomegranate sapling. It hadn’t grown taller in a single afternoon, yet it stood strong and green.',
      },
      {
        id: 'c4-p2',
        text: '“How did your day go, little gardener?” his mother asked, sitting beside him.',
      },
      {
        id: 'c4-p3',
        text: '“I helped Tariq with his sandal and shared my dates,” Zayd said, smiling. “It felt good to help him. Is that the kind of seed you meant?”',
      },
    ],
    glossary: {
      term: 'Sabr & Growth',
      arabic: 'صَبْر',
      pronunciation: 'sabr',
      meaning:
        'Patience and steady care. Just like a young sapling, kindness takes root quietly before we see all the fruit it brings.',
    },
  },
  {
    id: 'chapter-5',
    chapterNumber: 5,
    title: 'Alhamdulillah',
    timeOfDay: 'Early Twilight',
    imageSrc: '/src/assets/images/scene_5_evening_gratitude_1795078345039.jpg',
    imageAlt:
      'Tranquil Medina courtyard at early twilight with warm lantern glow, a crescent moon in a rose-indigo sky, and the small pomegranate sapling flourishing in the cool air.',
    caption: 'Fig. 5 — Cool evening air and quiet gratitude beneath the crescent moon.',
    paragraphs: [
      {
        id: 'c5-p1',
        text: '“Yes, my dear,” she said softly. “You planted a seed of care today. Keep tending it with sincerity, and may Allah bless it to grow into something wonderful.”',
      },
      {
        id: 'c5-p2',
        text: 'Zayd took a deep breath of the cool evening air, smiling as he whispered, “Alhamdulillah.”',
      },
    ],
    glossary: {
      term: 'Alhamdulillah',
      arabic: 'الْحَمْدُ لِلَّهِ',
      pronunciation: 'al-ham-du-lil-laah',
      meaning:
        '“All praise and thanks belong to Allah” — whispered with gratitude at the end of a day filled with care.',
    },
  },
];

export const BUILT_IN_STORIES: StoryRecord[] = [
  {
    id: 'zayd-little-seed',
    title: 'Zayd’s Little Seed of Kindness',
    subtitle: 'An Illustrated Story from Medina on Sadaqah & Gratitude',
    authorName: 'Featured Story',
    ageRange: 'Ages 4–9',
    description:
      'Join young Zayd in a gentle, heartwarming Islamic story for children about sharing, helping a friend in need, and understanding how small acts of kindness (sadaqah) grow over time with sincerity and gratitude (Alhamdulillah).',
    coverImage: '/src/assets/images/scene_1_courtyard_garden_1795078342910.jpg',
    hue: 'clay',
    vibe: 'Warm and grateful',
    prompts: [
      {
        title: 'Noticing Who Needs a Hand',
        question:
          'When Zayd saw Tariq hopping on one foot, he paused before eating his favorite snack. What small signs can we look for today to notice someone who needs help?',
      },
      {
        title: 'Invisible Seeds, Lasting Fruit',
        question:
          'The pomegranate sapling did not grow taller in a single afternoon, yet it stood strong and green. Why do you think good deeds take time to grow?',
      },
      {
        title: 'Gratitude Before Sleep',
        question:
          'Zayd ended his evening by whispering “Alhamdulillah.” What is one blessing or kind moment from today that we can say Alhamdulillah for tonight?',
      },
    ],
    tags: [
      'Islamic stories for kids',
      'Kids bedtime story',
      'Muslim children story',
      'Kindness in Islam',
      'Sadaqah for children',
      'Character building',
      'Islamic values',
      'Children audio story',
      'Moral stories for kids',
      'Family storytime',
    ],
    chapters: STORY_CHAPTERS,
    createdAt: '2026-11-19T00:00:00.000Z',
    isBuiltIn: true,
  },
  {
    id: 'girl-who-drew-the-sky',
    title: 'The Girl Who Drew the Sky',
    subtitle:
      'A gentle storybook for young dreamers — crafted for easy page-by-page reading and read-aloud pacing.',
    authorName: 'Featured Story',
    ageRange: 'Ages 3–8',
    description:
      'Maya’s pockets hold wax crayons instead of coins. When she runs out of paper on a sunny Tuesday, she turns her blank bedroom wall into a growing sky of sunbeams, floating trees, silver light, and shared wonder with friends.',
    coverImage: '/src/assets/images/maya_1_pocket_crayons_1795082931538.jpg',
    tags: [
      'Kids bedtime story',
      'Imagination & creativity',
      'Friendship & sharing',
      'Children audio story',
      'Read-aloud picture book',
      'Family storytime',
    ],
    chapters: [
      {
        id: 'maya-page-1',
        chapterNumber: 1,
        title: 'The Pocket Full of Crayons',
        timeOfDay: 'Warm Morning',
        imageSrc: '/src/assets/images/maya_1_pocket_crayons_1795082931538.jpg',
        imageAlt:
          'Warm morning light in a cozy room; Maya in a striped shirt sitting cross-legged with a rainbow of crayons scattered around her like fallen leaves.',
        caption:
          'Fig. 1 — Maya sitting cross-legged with a rainbow of crayons scattered like fallen leaves.',
        paragraphs: [
          {
            id: 'm1-p1',
            text: 'Maya’s pockets never held coins or pebbles. They held wax.',
          },
          {
            id: 'm1-p2',
            text: 'Red for apples, green for grass, and a stubby blue crayon that had shrunk down to the size of a ladybug. Wherever Maya walked, her fingers twitched for paper—the back of a grocery receipt, a smooth wooden step, or a patch of damp dirt after the rain.',
          },
        ],
      },
      {
        id: 'maya-page-2',
        chapterNumber: 2,
        title: 'A Wall Too Big for One Page',
        timeOfDay: 'Sunny Tuesday',
        imageSrc: '/src/assets/images/maya_2_blank_wall_1795082934684.jpg',
        imageAlt:
          'Maya standing on tiptoes beside a tall, blank wall next to her bed, holding a bright yellow crayon like a magic wand.',
        caption:
          'Fig. 2 — Standing on tiptoes beside the tall blank wall with a bright yellow crayon.',
        paragraphs: [
          {
            id: 'm2-p1',
            text: 'One sunny Tuesday, Maya ran out of paper.',
          },
          {
            id: 'm2-p2',
            text: 'Her sketchbook was full of sleepy cats, crooked houses, and spirals that didn’t go anywhere. She looked at the tall white wall beside her bed. It was wide and blank, like a quiet cloud waiting for weather.',
          },
          {
            id: 'm2-p3',
            text: '“What if,” Maya whispered, “I draw something that keeps growing?”',
          },
        ],
      },
      {
        id: 'maya-page-3',
        chapterNumber: 3,
        title: 'First Came the Sun',
        timeOfDay: 'Golden Morning',
        imageSrc: '/src/assets/images/maya_3_first_sun_1795082935698.jpg',
        imageAlt:
          'A cheerful hand-drawn sun glowing softly on the wall, casting a gentle golden wash across Maya’s smile.',
        caption:
          'Fig. 3 — A cheerful hand-drawn sun glowing softly across the room.',
        paragraphs: [
          {
            id: 'm3-p1',
            text: 'She started with a big, wobbly circle near the top. She pressed hard so the yellow shone like butter in the sun. Then came straight rays, wiggly rays, and one silly ray shaped like a curl.',
          },
          {
            id: 'm3-p2',
            text: 'Before she even finished the last ray, the room felt warmer—not hot like a noon walk, just soft like a blanket fresh from the line.',
          },
        ],
      },
      {
        id: 'maya-page-4',
        chapterNumber: 4,
        title: 'The Floating Forest',
        timeOfDay: 'Midday Wonder',
        imageSrc: '/src/assets/images/maya_4_floating_forest_1795082935055.jpg',
        imageAlt:
          'Whimsical floating trees with heart- and star-shaped leaves; a tiny purple bird perched happily on Maya’s shoulder.',
        caption:
          'Fig. 4 — Whimsical floating trees and a quiet purple bird on Maya’s shoulder.',
        paragraphs: [
          {
            id: 'm4-p1',
            text: 'Next, Maya drew a tree with roots dangling in thin air. Then another. Soon a whole little forest drifted across the wall, its leaves shaped like hearts, stars, and tiny boats.',
          },
          {
            id: 'm4-p2',
            text: 'A little purple bird hopped out of a leafy branch, shook its feathers, and landed right on Maya’s shoulder. It didn’t make a sound—only tilted its head as if asking, What next?',
          },
        ],
      },
      {
        id: 'maya-page-5',
        chapterNumber: 5,
        title: 'When the Crayons Ran Low',
        timeOfDay: 'Afternoon Light',
        imageSrc: '/src/assets/images/maya_5_low_crayons_1795082934971.jpg',
        imageAlt:
          'Maya looking tired with a tiny blue crayon stub; a silver pebble glinting on the sunlit windowsill beside the purple bird.',
        caption:
          'Fig. 5 — A tiny sky-blue stub and a glinting silver pebble on the windowsill.',
        paragraphs: [
          {
            id: 'm5-p1',
            text: 'By afternoon, Maya’s hand ached, and her favorite sky-blue crayon was down to a tiny nub. She tried to draw a wide river, but the blue line kept fading into pale wisps.',
          },
          {
            id: 'm5-p2',
            text: 'Maya frowned. “I don’t have enough blue left for a whole river.”',
          },
          {
            id: 'm5-p3',
            text: 'The purple bird hopped onto her wrist and tapped a tiny silver pebble sitting on the windowsill.',
          },
        ],
      },
      {
        id: 'maya-page-6',
        chapterNumber: 6,
        title: 'Painting with Light',
        timeOfDay: 'Sunlit Afternoon',
        imageSrc: '/src/assets/images/maya_6_painting_light_1795082934458.jpg',
        imageAlt:
          'Shimmering silver light ripples dancing across the wall and floor as Maya guides the silver pebble.',
        caption:
          'Fig. 6 — Shimmering silver light ripples dancing across the wall and floor.',
        paragraphs: [
          {
            id: 'm6-p1',
            text: 'Maya picked up the silver pebble and dragged it lightly across the wall. It didn’t leave wax—it caught the sunlight and bounced silver sparkles across the room like water dancing on a pond.',
          },
          {
            id: 'm6-p2',
            text: 'She didn’t need a river made of wax. A river of light moved all by itself.',
          },
        ],
      },
      {
        id: 'maya-page-7',
        chapterNumber: 7,
        title: 'Room for Everyone',
        timeOfDay: 'Late Afternoon',
        imageSrc: '/src/assets/images/maya_7_room_everyone_1795082934717.jpg',
        imageAlt:
          'Three kids laughing together, Maya, Leo drawing chalk frogs near the baseboard, and Tariq taping a bright red yarn bridge.',
        caption:
          'Fig. 7 — Maya, Leo, and Tariq adding chalk frogs and a bright red yarn bridge.',
        paragraphs: [
          {
            id: 'm7-p1',
            text: 'Soon, Maya’s friends came over. Leo brought a box of chalk; Tariq brought leftover bits of yarn. Instead of keeping the wall all to herself, Maya handed over the edges.',
          },
          {
            id: 'm7-p2',
            text: 'Leo drew hopping frogs near the baseboard. Tariq taped a bright red yarn bridge from one floating tree to another.',
          },
        ],
      },
      {
        id: 'maya-page-8',
        chapterNumber: 8,
        title: 'Goodnight, Little Sky',
        timeOfDay: 'Bedtime Glow',
        imageSrc: '/src/assets/images/maya_8_goodnight_sky_1795082934828.jpg',
        imageAlt:
          'Peaceful nighttime scene; Maya tucked into bed beneath a glowing, dreamy mural of sun, floating trees, and shimmering light.',
        caption:
          'Fig. 8 — Tucked under the quilt beneath the glowing, dreamy sky mural.',
        paragraphs: [
          {
            id: 'm8-p1',
            text: 'When bedtime came, the sun on the wall dimmed to a soft amber glow, and the silver river hummed a quiet hush.',
          },
          {
            id: 'm8-p2',
            text: 'Maya curled under her quilt, her fingers still smelling faintly of wax and adventure. Tomorrow, she knew, the wall would be waiting—and so would whatever she imagined next.',
          },
        ],
      },
    ],
    hue: 'sky',
    vibe: 'Wonder and shared art',
    prompts: [
      {
        title: 'Your Wall',
        question:
          'If your bedroom wall could hold one drawing that stayed warm and bright all night, what would you draw first?',
      },
      {
        title: 'Room for Friends',
        question:
          'Maya handed over the edges of her wall when Leo and Tariq arrived. How does a story or game change when everyone gets a turn to add to it?',
      },
    ],
    createdAt: '2026-11-19T02:00:00.000Z',
    isBuiltIn: true,
  },
  createStoryboardStory(
    'echoes-in-a-jar',
    'The Boy Who Caught Echoes in a Jar',
    'sky',
    'Soft and hushed',
    'Ages 4–8',
    '/src/assets/images/story_echoes_jar_1795111722554.jpg',
    'Oliver traps the last syllable of a shout in a mason jar, then pours the whisper back when his room is too loud.',
    [
      [
        'A Quiet Canyon',
        'Early Morning',
        'A boy at the rim of a quiet canyon, mist rising like steam.',
        'Oliver lived where a shout came back only once, and only the very last piece of it.',
        'He liked that. A whole yell was a lot. A last syllable was something you could hold.',
      ],
      [
        'The Mason Jar',
        'Morning Light',
        'A glass jar on a wooden sill, a ribbon of sound curling up like mist.',
        'One morning he yelled “hello” into a mason jar and clapped the lid on fast.',
        'The jar kept the “oh.” It glowed the way a saved breath glows in cold air.',
      ],
      [
        'Too Much Noise',
        'Busy Afternoon',
        'A whisper pouring from the jar into a boy’s cupped hands.',
        'Later the room was full of chairs, kettles, and a radio that would not pick a song.',
        'Oliver loosened the lid and poured the whisper into his hands. The room didn’t go silent. It went kinder.',
      ],
      [
        'Saved for Later',
        'Bedtime',
        'A dim jar on a nightstand, no brighter than a sleepy firefly.',
        'He didn’t trap every word. Only the soft ones, and only when he meant to give them back.',
        'At bedtime the jar sat quiet, and so did Oliver.',
      ],
    ]
  ),
  createStoryboardStory(
    'baker-of-tiny-wishes',
    'The Baker of Tiny Wishes',
    'gold',
    'Cozy and warm',
    'Ages 4–8',
    '/src/assets/images/story_wishes_bakery_1795111724644.jpg',
    'Grandma Mina’s bakery doesn’t charge coins. Children trade one small worry for a warm cardamom bun.',
    [
      [
        'No Coins on the Counter',
        'Morning Bake',
        'Flour-dusted apron, golden buns cooling on wire racks, no prices in sight.',
        'Grandma Mina’s bakery took a different kind of payment: one small worry, spoken out loud.',
        'The oven was already warm. The worries had not arrived yet.',
      ],
      [
        'The Trade',
        'Late Morning',
        'A child sets a gray puff of worry beside a round cardamom bun.',
        'A child put a wobbly worry on the counter, the kind that shows up before a spelling test.',
        'Mina tucked it under a bun still warm enough to fog a window.',
      ],
      [
        'Cinnamon Steam',
        'Noon',
        'Gray worry-clouds dissolving into cinnamon sparkles above the rack.',
        'The worry rose with the steam and came apart into sugar sparkles.',
        'They smelled like comfort, which is a kind of answer.',
      ],
      [
        'The Walk Home',
        'Early Evening',
        'A bakery door closing, one warm parcel, a quiet street.',
        'Nobody left with empty hands or a heavier heart.',
        'The bell on the door sounded like a thank-you that didn’t need words.',
      ],
    ]
  ),
  createStoryboardStory(
    'clockwork-kite',
    'The Clockwork Kite',
    'sky',
    'Curious and playful',
    'Ages 5–9',
    '/src/assets/images/story_clockwork_kite_1795111724929.jpg',
    'Tessa’s kite has brass gears instead of wooden sticks. When the wind gets shy, the gears keep it hovering just high enough to read the clouds.',
    [
      [
        'Gears, Not Sticks',
        'Workshop Morning',
        'Brass cogs where a kite’s crosspiece should be, a bright ribbon coiled beside them.',
        'Tessa built her kite around brass gears. They were heavy.',
        'Her uncle said a kite ought to be light. Tessa waited for wind anyway.',
      ],
      [
        'The Hill',
        'Windy Noon',
        'A girl on a grassy hill, the kite sagging, then a tiny click of gears.',
        'On the hill the wind was strong, and then it wasn’t. The kite sagged like a tired flag.',
        'Then the gears clicked, soft as a pocket watch under a pillow.',
      ],
      [
        'Just High Enough',
        'Bright Afternoon',
        'The kite hovering, clouds shaped like a whale, a boot, and a sleeping cat.',
        'The kite hovered where Tessa could see the clouds as if they were pages.',
        'A whale. A boot. A sleeping cat. She did not turn the page too fast.',
      ],
      [
        'The Click at Dusk',
        'Pastel Dusk',
        'Ribbon reeling in, brass glinting, the sky going peach.',
        'She wound nothing. The wind had already taught the gears their job.',
        'She reeled the ribbon in slowly, so the last cloud could finish its sentence.',
      ],
    ]
  ),
  createStoryboardStory(
    'library-behind-the-rain',
    'The Library Behind the Rain Curtain',
    'sage',
    'Hushed and wonder-filled',
    'Ages 5–9',
    '/src/assets/images/story_rain_library_1795111725518.jpg',
    'When summer rain drums on the shed, a tiny door appears between two watering cans and opens onto a library of leaf-bound books.',
    [
      [
        'Rain on the Tin',
        'Sudden Shower',
        'Rain stitching the roof of a garden shed, mint leaves shaking.',
        'Whenever summer rain began, the shed ticked like a clock that had somewhere to be.',
        'Noor stood under the eaves and listened for the second sound, the one under the rain.',
      ],
      [
        'Between the Cans',
        'Storm Light',
        'A tiny glowing door between two watering cans, light on wet stones.',
        'A door no taller than a watering can appeared in the gap.',
        'Warm light spilled onto the stones and made each raindrop look kept, not lost.',
      ],
      [
        'Books of Leaves',
        'Lantern Quiet',
        'An open book bound in a pressed leaf, a breeze lifting the page.',
        'Inside, the books were bound in pressed leaves. Their titles were veins, not ink.',
        'A breeze turned a page without being asked, and Noor let it.',
      ],
      [
        'Before the Sun',
        'Rain Thinning',
        'The shed in a brightening garden, one remembered sentence in a child’s pocket.',
        'When the rain thinned, the door thinned too.',
        'Noor stepped back with one sentence she could still feel, and the mint smelled louder than before.',
      ],
    ]
  ),
  createStoryboardStory(
    'umbrella-that-danced',
    'The Umbrella That Learned to Dance',
    'rose',
    'Silly and light',
    'Ages 3–7',
    '/src/assets/images/story_dancing_umbrella_1795111725601.jpg',
    'Sam’s polka-dot umbrella refuses to stay still. It twirls over puddles and bows to snails.',
    [
      [
        'In the Stand',
        'Gray Morning',
        'A red polka-dot umbrella leaning by a door, already a little restless.',
        'Sam’s umbrella did not like being a stick in a stand.',
        'On dry days it behaved. It was not a dry day.',
      ],
      [
        'The First Puddle',
        'After Rain',
        'The umbrella spinning over a mirror puddle that holds trees and sky.',
        'At the first puddle it twirled, smooth as a slow song.',
        'The mud never reached Sam’s shoes. The sky did, in the water.',
      ],
      [
        'A Polite Bow',
        'Garden Path',
        'The umbrella tipping like a hat toward a snail on the wet path.',
        'It tipped forward like a hat saying good morning to a snail.',
        'The snail did not hurry. Neither did they.',
      ],
      [
        'One Last Drop',
        'Back Indoors',
        'The closed umbrella dripping a single drop in a perfect circle.',
        'At home Sam shook it out.',
        'One drop ran in a circle, as if the dance wasn’t quite finished.',
      ],
    ]
  ),
  createStoryboardStory(
    'moons-lost-button',
    'The Moon’s Lost Button',
    'dusk',
    'Gentle and cooperative',
    'Ages 4–8',
    '/src/assets/images/story_moons_button_1795111762375.jpg',
    'A silver button rolls off the night sky into a hedgehog’s garden. A raccoon and a hedgehog carry it back to the highest roof.',
    [
      [
        'A Silver Click',
        'Crisp Night',
        'A glowing silver disc rolling through orange leaves under a crescent moon.',
        'One autumn night a bright button popped off the sky and rolled downhill.',
        'It sounded like a coin, but warmer.',
      ],
      [
        'The Garden',
        'Moonlight',
        'A hedgehog and a raccoon looking at the silver button, neither of them grabbing.',
        'It stopped in a hedgehog’s garden. A raccoon was already there, curious, not grabbing.',
        'They looked at each other the way friends do when a job is bigger than one pair of paws.',
      ],
      [
        'Uphill',
        'Slow Climb',
        'Two small friends pushing a glowing disc up a leaf-covered hill.',
        'They pushed together. The button was warm, like a stone that had lived in a pocket all day.',
        'When one slipped, the other waited. The hill did not mind.',
      ],
      [
        'The Highest Roof',
        'Late Night',
        'A rooftop, a hedgehog, a raccoon, and the silver button lifted toward the dark.',
        'From the highest rooftop they lifted it back toward the dark.',
        'The sky looked finished again. The hedgehog sneezed, which is a kind of cheer.',
      ],
    ]
  ),
  createStoryboardStory(
    'pocket-sized-garden',
    'The Pocket-Sized Garden',
    'sage',
    'Tender and hopeful',
    'Ages 4–8',
    '/src/assets/images/story_pocket_garden_1795111761850.jpg',
    'Amir’s antique matchbox holds a pinch of soil and one seed. A tiny fern and a bell-flower grow inside, and the flower rings when kindness happens nearby.',
    [
      [
        'The Matchbox',
        'Quiet Desk',
        'An open antique matchbox on a wooden desk, a pinch of soil inside.',
        'Amir received a matchbox that had never held a match.',
        'Inside was a pinch of soil and one seed, smaller than a freckle.',
      ],
      [
        'One Drop',
        'Next Morning',
        'A tiny green fern unfurling inside the matchbox, one drop of water beside it.',
        'He gave it one drop of water a day. Not two. The fern unfurled like a green question.',
        'Amir answered by waiting.',
      ],
      [
        'The Bell-Flower',
        'Soft Daylight',
        'A crumb-sized bell-flower blooming in the matchbox.',
        'A single flower opened, the size of a crumb, shaped like a bell.',
        'It did not ring yet. It was learning the room.',
      ],
      [
        'When It Rang',
        'Afternoon Stillness',
        'Amir very still at the desk, the tiny flower glowing as if it had just chimed.',
        'It rang, very softly, when someone nearby chose kindness.',
        'Amir learned to listen for it the way other people listen for the kettle.',
      ],
    ]
  ),
  createStoryboardStory(
    'lighthouse-of-lost-toys',
    'The Lighthouse of Lost Toys',
    'dusk',
    'Nostalgic and reassuring',
    'Ages 4–8',
    '/src/assets/images/story_lost_lighthouse_1795111762336.jpg',
    'A striped lighthouse does not guide ships. Its beam lights forgotten mittens, marbles, and socks so they can find their way home.',
    [
      [
        'Not for Ships',
        'Harbor Fog',
        'A striped lighthouse cutting a golden beam through soft fog.',
        'At the edge of a sleepy harbor, the lighthouse swept its beam over the water.',
        'The sailors already knew the way. The light was looking for something smaller.',
      ],
      [
        'One Mitten',
        'Foggy Evening',
        'A single mitten on a post, held in a warm beam.',
        'The light rested on a mitten hooked on a post.',
        'By morning a child was wearing both hands warm again.',
      ],
      [
        'Marbles',
        'Deep Fog',
        'Colorful marbles waking in the beam and rolling toward the houses.',
        'Stray marbles woke up like tiny planets and rolled toward the houses that missed them.',
        'They clicked on the boards, polite as knocking.',
      ],
      [
        'A Sock at the Door',
        'Harbor Dawn',
        'A slightly damp sock on a doorstep, the lighthouse dimming behind it.',
        'A forgotten sock arrived on a doorstep, slightly damp, very sure of itself.',
        'The lighthouse dimmed, its job done, until the next thing was lost.',
      ],
    ]
  ),
  createStoryboardStory(
    'girl-who-tuned-the-wind',
    'The Girl Who Tuned the Wind',
    'sky',
    'Musical and soothing',
    'Ages 5–9',
    '/src/assets/images/story_wind_chimes_1795111761488.jpg',
    'Layla hangs sea-glass, bamboo, and tin-spoon chimes. By shifting their lengths she plays breezes that help the street sleep on hot nights.',
    [
      [
        'The Porch',
        'Late-Day Sun',
        'Sea-glass, bamboo, and tin spoons hanging where a warm breeze can find them.',
        'Layla hung sea glass, hollow bamboo, and tin spoons where the wind already liked to visit.',
        'She did not own the wind. She only gave it notes.',
      ],
      [
        'A Thumb Shorter',
        'Golden Hour',
        'Hands sliding a spoon a little shorter, curtains beginning to move.',
        'She shifted a spoon a thumb shorter. The note cooled.',
        'A bamboo tube a little longer made the breeze sound like a yawn.',
      ],
      [
        'Hot Night',
        'Open Windows',
        'A row of open windows, curtains lifting, the porch chimes in the distance.',
        'The neighbors’ windows were open. The melody didn’t shout.',
        'It gave the heat somewhere else to go.',
      ],
      [
        'Breathing Slow',
        'Moon on Glass',
        'The porch at night, sea glass catching a little moon, the street gone quiet.',
        'Someone laughed, then didn’t. Breathing slowed down the row of houses.',
        'Layla left the chimes as they were. The wind knew the rest.',
      ],
    ]
  ),
  createStoryboardStory(
    'map-to-tomorrow',
    'The Map to Tomorrow',
    'clay',
    'Uplifting and open',
    'Ages 5–9',
    '/src/assets/images/story_tomorrow_map_1795111761513.jpg',
    'Mateo finds a map with no roads — only blank squares. Each day his crayons fill one: a new friend, a surprise rain, something he has never tried.',
    [
      [
        'No Roads',
        'Kitchen Table',
        'A folded paper map of empty squares, crayons waiting, no words on the page.',
        'Mateo found a folded map with no rivers and no mountains.',
        'Only empty squares, patient as windows.',
      ],
      [
        'Two Hands',
        'After School',
        'A colored square with a drawing of two hands sharing a blue crayon.',
        'The first square he colored was the day he shared the blue crayon at the long table.',
        'He didn’t write a label. He drew two hands, and that was the whole place.',
      ],
      [
        'Surprise Rain',
        'A Wet Afternoon',
        'Silver crayon lines for rain, the paper puckered and still bright.',
        'Another square became silver lines. He had danced in rain he didn’t plan.',
        'The paper puckered. That was allowed.',
      ],
      [
        'Left Blank',
        'Evening',
        'One empty square and a crayon set beside it, not touching it yet.',
        'One square stayed empty on purpose: something he had never tried.',
        'He set the crayon beside it and left it for tomorrow.',
      ],
    ]
  ),
];

function createStoryboardStory(
  id: string,
  title: string,
  hue: StoryHue,
  vibe: string,
  ageRange: string,
  coverImage: string,
  description: string,
  frames: [string, string, string, string, string][]
): StoryRecord {
  return {
    id,
    title,
    subtitle: 'A gentle four-frame storyboard for read-aloud storytime',
    authorName: 'Family Shelf',
    ageRange,
    description,
    coverImage,
    hue,
    vibe,
    tags: ['Storyboard', 'Kids bedtime story', 'Read-aloud', 'Family storytime'],
    prompts: [
      {
        title: 'Picture the Frame',
        question: `Which frame in “${title}” would you most like to illustrate, and what colors would you choose?`,
      },
      {
        title: 'Quiet Moment',
        question: `What part of “${title}” felt calmest or kindest to you tonight?`,
      },
    ],
    chapters: frames.map((frame, idx) => ({
      id: `${id}-${idx + 1}`,
      chapterNumber: idx + 1,
      title: frame[0],
      timeOfDay: frame[1],
      imageSrc: coverImage,
      imageAlt: frame[2],
      caption: `Fig. ${idx + 1} — ${frame[2]}`,
      visualNote: frame[2],
      paragraphs: [
        { id: `${id}-${idx + 1}-p1`, text: frame[3] },
        { id: `${id}-${idx + 1}-p2`, text: frame[4] },
      ],
    })),
    createdAt: '2026-11-19T04:00:00.000Z',
    isBuiltIn: true,
  };
}

export const ARTWORK_GALLERY = [
  {
    label: 'Courtyard Garden',
    url: '/src/assets/images/scene_1_courtyard_garden_1795078342910.jpg',
  },
  {
    label: 'Medina Lane',
    url: '/src/assets/images/scene_2_medina_lane_1795078344389.jpg',
  },
  {
    label: 'Shade Tree Bench',
    url: '/src/assets/images/scene_3_sharing_dates_1795078344254.jpg',
  },
  {
    label: 'Golden Sunset',
    url: '/src/assets/images/scene_4_dusk_sapling_1795078344613.jpg',
  },
  {
    label: 'Twilight Lanterns',
    url: '/src/assets/images/scene_5_evening_gratitude_1795078345039.jpg',
  },
  {
    label: 'Crayons & Sunbeams',
    url: '/src/assets/images/maya_1_pocket_crayons_1795082931538.jpg',
  },
  {
    label: 'Nighttime Sky Mural',
    url: '/src/assets/images/maya_8_goodnight_sky_1795082934828.jpg',
  },
  {
    label: 'Clockwork Kite',
    url: '/src/assets/images/story_clockwork_kite_1795111724929.jpg',
  },
  {
    label: 'Pocket-Sized Garden',
    url: '/src/assets/images/story_pocket_garden_1795111761850.jpg',
  },
  {
    label: 'Moon’s Lost Button',
    url: '/src/assets/images/story_moons_button_1795111762375.jpg',
  },
  {
    label: 'Lost Toys Lighthouse',
    url: '/src/assets/images/story_lost_lighthouse_1795111762336.jpg',
  },
];

export const FAMILY_DISCUSSION_PROMPTS = [
  {
    number: '01',
    title: 'Noticing Who Needs a Hand',
    question:
      'When Zayd saw Tariq hopping on one foot, he paused before eating his favorite snack. What small signs can we look for today to notice someone who needs help?',
  },
  {
    number: '02',
    title: 'Invisible Seeds, Lasting Fruit',
    question:
      'The pomegranate sapling did not grow taller in a single afternoon, yet it stood strong and green. Why do you think good deeds take time to grow?',
  },
  {
    number: '03',
    title: 'Gratitude Before Sleep',
    question:
      'Zayd ended his evening by whispering “Alhamdulillah.” What is one blessing or kind moment from today that we can say Alhamdulillah for tonight?',
  },
];

export const KINDNESS_PRESETS = [
  'Shared a favorite snack with someone',
  'Helped tidy up without being asked',
  'Offered a kind greeting (Assalamu Alaikum)',
  'Comforted a sibling or friend who felt sad',
  'Watered a plant or cared for a pet',
  'Said Alhamdulillah before bedtime',
];

export interface KindnessHadith {
  id: string;
  arabic: string;
  translation: string;
  source: string;
  reflection: string;
}

export const KINDNESS_HADITHS: KindnessHadith[] = [
  {
    id: 'every-good-deed',
    arabic: 'كُلُّ مَعْرُوفٍ صَدَقَةٌ',
    translation: 'Every act of goodness is charity (sadaqah).',
    source: 'Sahih al-Bukhari 6021 · Sahih Muslim 1005',
    reflection:
      'You do not need coins to give sadaqah—any gentle, helpful deed counts.',
  },
  {
    id: 'smile-is-charity',
    arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
    translation: 'Smiling in the face of your brother or sister is charity for you.',
    source: 'Jami‘ at-Tirmidhi 1956',
    reflection:
      'A warm smile when someone feels shy or tired can brighten their whole day.',
  },
  {
    id: 'planting-a-tree',
    arabic:
      'مَا مِنْ مُسْلِمٍ يَغْرِسُ غَرْسًا أَوْ يَزْرَعُ زَرْعًا فَيَأْكُلُ مِنْهُ طَيْرٌ أَوْ إِنْسَانٌ أَوْ بَهِيمَةٌ إِلَّا كَانَ لَهُ بِهِ صَدَقَةٌ',
    translation:
      'Whoever plants a tree or sows seeds, and a bird, person, or animal eats from it, it is counted as charity for them.',
    source: 'Sahih al-Bukhari 2320 · Sahih Muslim 1553',
    reflection:
      'Caring for plants and creatures keeps giving long after you plant the seed.',
  },
  {
    id: 'helping-others',
    arabic: 'وَاللَّهُ فِي عَوْنِ الْعَبْدِ مَا كَانَ الْعَبْدُ فِي عَوْنِ أَخِيهِ',
    translation:
      'Allah helps the servant as long as the servant helps their brother or sister.',
    source: 'Sahih Muslim 2699',
    reflection:
      'When we pause to help a friend or sibling in need, Allah takes care of us too.',
  },
  {
    id: 'kind-word',
    arabic: 'وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ',
    translation: 'And a good, gentle word is charity.',
    source: 'Sahih al-Bukhari 2989 · Sahih Muslim 1009',
    reflection:
      'Saying thank you, encouraging someone, or speaking softly is a gift from the heart.',
  },
];

export const STORY_TAGS = [
  'Islamic stories for kids',
  'Kids bedtime story',
  'Muslim children story',
  'Kindness in Islam',
  'Sadaqah for children',
  'Character building',
  'Islamic values',
  'Children audio story',
  'Moral stories for kids',
  'Family storytime',
];
