import { StoryChapter, StoryRecord } from '../types/story';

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
    createdAt: '2026-11-19T02:00:00.000Z',
    isBuiltIn: true,
  },
];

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
