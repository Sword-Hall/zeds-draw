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
  createExpandedStory("echoes-in-a-jar", "The Boy Who Caught Echoes in a Jar", "sky", "Quiet, thoughtful and reassuring", "Ages 4–8", "/src/assets/images/story_echoes_jar_1795111722554.jpg", "Oliver discovers that an echo can be more than a sound coming back. A gentle story about listening carefully, making room for feelings, and discovering how quiet can help people feel safe.", [{"title":"The Valley That Answered","timeOfDay":"Cool Morning","imageAlt":"Oliver standing at the edge of a green valley, with low mist and birds circling above the distant hills.","paragraphs":["Oliver lived beside a valley where every sound returned as an echo. A bird called once, and the hills answered. A wooden gate clicked, and the valley sent back a softer click. Oliver liked to stand on the path and listen.","He was not the loudest child in the village. While other children shouted their names across the fields, Oliver preferred small sounds: rain touching a leaf, a spoon resting in a cup, and his grandmother humming while she kneaded bread."]},{"title":"A Jar for One Small Sound","timeOfDay":"Late Morning","imageAlt":"A clear mason jar resting on a windowsill beside a notebook and a small blue ribbon.","paragraphs":["One morning Oliver carried an empty mason jar to the valley. He called, “Good morning!” and listened as the hills returned the last little part of his greeting. It sounded like a tiny bird hiding behind the rocks.","Oliver held the jar open, as if he could catch the sound. Of course, the echo slipped away. Still, he tied a blue ribbon around the glass and decided it would be his listening jar, a reminder to notice things other people hurried past."]},{"title":"When the House Became Too Loud","timeOfDay":"Afternoon","imageAlt":"Oliver sitting beside his younger cousin in a lively family room, with toys and cushions around them.","paragraphs":["That afternoon his cousins visited. Everyone spoke at once. A toy drum thumped, a chair scraped, and the kettle whistled from the kitchen. Oliver's little cousin Sami covered his ears and crawled beneath the table.","Oliver remembered the valley. He did not tell Sami to stop feeling upset. Instead, he sat nearby and spoke softly. “Would you like to hear the quietest sound I know?” Sami peeked out, and Oliver tapped one fingernail gently against the jar."]},{"title":"A Space for a Whisper","timeOfDay":"Quiet Afternoon","imageAlt":"Two children sitting together by an open window while a curtain moves in a light breeze.","paragraphs":["The little tap was not magic, but Sami smiled. Oliver invited him to listen for the sounds beyond the room. They heard a pigeon on the roof, a bicycle bell far down the lane, and leaves brushing the window.","The house was still busy, yet Sami no longer felt alone in the noise. Oliver learned that helping did not always mean fixing everything. Sometimes it meant sitting beside someone, asking what they needed, and giving them time to answer."]},{"title":"Returning the Echo","timeOfDay":"Golden Evening","imageAlt":"Oliver and Sami walking together toward the valley as the sun settles behind the hills.","paragraphs":["When the visitors had gone, Oliver carried his jar back to the valley. He untied the blue ribbon and placed the jar on a flat stone. The wind moved through the grass, and the hills waited in their familiar silence.","Oliver called, “Thank you for listening.” The echo returned gently. Sami tried too, using a voice no louder than a whisper. The valley answered both children, and they stood quietly until the last sound faded into the evening."]},{"title":"The Best Sound to Keep","timeOfDay":"Bedtime","imageAlt":"The jar on Oliver's bedside table, moonlight on the glass and a small note beside it.","paragraphs":["At bedtime Oliver placed the empty jar beside his lamp. He had not caught a single echo, but he had learned something worth keeping. He could listen to a friend without rushing, and he could make a little room when the world felt too loud.","In his notebook he wrote, “A good listener does not need a jar. A good listener brings a patient heart.” Then he closed the book, whispered goodnight to Sami across the hall, and fell asleep to the soft night sounds."]}], [{"title":"Listening Carefully","question":"Which small sounds do you notice when everyone around you becomes quiet?"},{"title":"Helping Without Rushing","question":"How did Oliver help Sami feel safer without telling him how to feel?"},{"title":"Your Listening Jar","question":"What kind or peaceful memory would you place in an imaginary listening jar?"}]),
  createExpandedStory("baker-of-tiny-wishes", "The Baker of Tiny Wishes", "gold", "Warm, generous and hopeful", "Ages 5–9", "/src/assets/images/story_pocket_garden_1795111761850.jpg", "Safiya finds little wish notes tucked beneath the bakery door. With her grandmother and a whole neighborhood, she learns that a wish becomes brighter when someone turns it into a thoughtful action.", [{"title":"Before the Sun Woke","timeOfDay":"Early Morning","imageAlt":"A small neighborhood bakery glowing warmly before sunrise, with bowls of flour and bread trays.","paragraphs":["Safiya woke before the first call of the street vendors because Saturday was baking day. Her grandmother's bakery smelled of cardamom, warm milk, and yesterday's firewood. Safiya tied her apron twice and climbed onto the sturdy step beside the counter.","Grandmother taught her to measure flour slowly. “The dough notices when we hurry,” she said. Safiya smiled at the bowl. She liked the quiet work of baking: weighing, stirring, waiting, and watching something simple become enough for many people."]},{"title":"The Notes Under the Door","timeOfDay":"Morning Light","imageAlt":"A folded paper star and several colorful notes resting on the bakery doorstep.","paragraphs":["As Safiya swept the entrance, she found a folded note beneath the door. It read, “I wish someone would play with me after school.” Another said, “I wish my little brother would stop being afraid of the dark.” The notes had no names.","Safiya showed them to Grandmother. “Should we bake a wish-shaped cake?” she asked. Grandmother laughed kindly. “We can bake something lovely, but a wish often needs more than sugar. Perhaps we can think of a small action that would help.”"]},{"title":"A Plan Made of Flour","timeOfDay":"Late Morning","imageAlt":"Safiya writing a short list beside a tray of round rolls, with flour on her sleeves.","paragraphs":["Safiya made a list. For the lonely child, she could ask her friends to invite someone new into their game. For the frightened little brother, she could help the family make a bedtime lantern from a safe battery light and colored paper.","The list grew longer than she expected. One note wished for a thank-you. Another wished for help carrying groceries. Safiya understood that none of these wishes required a grand celebration. They needed attention, patience, and people willing to begin."]},{"title":"The Batch That Went Wrong","timeOfDay":"Afternoon","imageAlt":"A tray of uneven rolls on a kitchen table as Safiya and her grandmother begin again.","paragraphs":["Their first tray came out lopsided. Safiya had added too much water, and the rolls leaned into one another like sleepy ducks. She frowned, certain the bakery would laugh at her mistake.","Grandmother broke one open and tasted it. “It is still bread,” she said. “We can learn from this batch and make another.” Safiya helped knead again, this time adding water little by little. The second dough rose smoothly beneath a clean cloth."]},{"title":"A Neighborhood of Helpers","timeOfDay":"Late Afternoon","imageAlt":"Neighbors carrying bread baskets along a sunny lane, greeting one another warmly.","paragraphs":["When the fresh rolls cooled, Grandmother packed them into paper bags. Safiya carried one to the family with the frightened little boy and asked whether he would like to decorate a lantern with her. His older sister joined them, and soon the room held paper moons and gentle laughter.","Her friends delivered another bag to the new child on their street and invited him to play the next afternoon. A neighbor helped an older man carry his groceries. The wish notes were becoming real, one small kindness at a time."]},{"title":"The Wish That Came Back","timeOfDay":"Evening","imageAlt":"Safiya placing a basket of bread beside her grandmother while a final handwritten note sits on the counter.","paragraphs":["At closing time Safiya found a final note beneath the door. It said, “I wish I could help someone the way someone helped me today.” There was no name, only a little drawing of a loaf with a smiling face.","Safiya placed the note in a tin beside the recipe cards. She now knew why Grandmother called the bakery a place for more than bread. Flour could feed a family, but thoughtful hands could help a whole street feel like neighbors. Tomorrow, they would begin again."]}], [{"title":"Tiny Actions","question":"Which wish in the story could you help turn into a real action?"},{"title":"Learning from Mistakes","question":"What did Safiya learn when the first batch of rolls did not turn out as planned?"},{"title":"A Neighborhood Wish","question":"What small wish might someone near you have today?"}]),
  createExpandedStory("clockwork-kite", "The Clockwork Kite", "sky", "Adventurous, inventive and kind", "Ages 5–9", "/src/assets/images/story_clockwork_kite_1795111724929.jpg", "A curious child builds a kite with a tiny wooden clockwork tail. When the wind refuses to follow the plan, the builder learns that good ideas grow when we adapt and work together.", [{"title":"The Kite in the Workshop","timeOfDay":"Bright Morning","imageAlt":"A wooden workbench with paper, string, light gears and a half-built kite beside a sunny window.","paragraphs":["Rafi loved making things that moved. His grandfather's workshop held wooden wheels, loose buttons, smooth stones, and jars of screws. On the highest shelf sat a kite frame shaped like a bird, waiting for someone brave enough to finish it.","Rafi wanted his kite to be different. He built a small clockwork tail from light wooden pieces. When the gears turned, the tail would flutter like a bird's feathers. Grandfather reminded him to keep the kite light and test each piece before tying it in place."]},{"title":"A Friend with a Careful Eye","timeOfDay":"Late Morning","imageAlt":"Rafi showing a kite to Hana, who points toward a loose knot near the tail.","paragraphs":["Hana came by after breakfast. She was good at noticing tiny details, though she rarely called attention to herself. Rafi proudly showed her the gears. Hana admired them, then pointed to a loose knot near the tail.","Rafi almost said the knot would be fine. Instead, he looked again. Hana was right: one tug could loosen the whole frame. They tied it together, tested the string, and wrote down what they had changed so they would remember next time."]},{"title":"The Wind Changes Its Mind","timeOfDay":"Afternoon","imageAlt":"A kite lifting above a green hill while clouds move quickly across a wide sky.","paragraphs":["At the hill, the wind was stronger than it had been in the garden. Rafi ran, the kite rose, and its paper wings caught the air. For a moment the clockwork tail turned beautifully. Then a gust twisted the kite sideways.","Rafi pulled too hard. The string shook in his hands, and the kite dipped toward the grass. Grandfather called from the safe open path, “Give it room. Watch the wind before you answer it.” Rafi loosened his grip and let the kite settle."]},{"title":"A Better Way to Fly","timeOfDay":"Late Afternoon","imageAlt":"Hana and Rafi adjusting the kite tail together while Grandfather watches from a picnic blanket.","paragraphs":["Hana noticed that one gear caught whenever the kite tilted left. They sat on the grass, removed the tail carefully, and moved the smallest wooden wheel. Rafi wanted to finish quickly, but Hana suggested testing each change before adding another.","Their second try was steadier. The kite rose when the breeze lifted and dipped when it softened. Rafi no longer tried to make it obey every movement. He watched, adjusted, and trusted the work they had done together."]},{"title":"The Kite in the Open Sky","timeOfDay":"Golden Evening","imageAlt":"A bird-shaped paper kite flying high over a grassy hill, its tail fluttering in the sunset.","paragraphs":["As the sun turned the clouds gold, the kite climbed above the hill. Its little gears turned, not like a machine trying to control the sky, but like a small companion dancing with the wind. Hana held the spool while Rafi guided the line.","Other children gathered to watch. Rafi invited them to take turns holding the spool, showing each one how to keep the line safe and give the kite room. The kite became more beautiful when more hands helped it fly."]},{"title":"A Design Still Growing","timeOfDay":"Nightfall","imageAlt":"The clockwork kite resting on a workshop wall beside a notebook filled with careful drawings.","paragraphs":["Back in the workshop, Rafi drew the kite again, this time adding Hana's idea for a stronger joint. Grandfather placed the drawing beside the old frame. “A good maker does not need every first idea to be perfect,” he said. “A good maker keeps learning.”","Rafi wrote the date beneath the drawing and left space for the next improvement. The kite was safely resting, but the idea was still moving. He and Hana planned to build another one for the neighborhood children, with room for every young maker to add a careful touch."]}], [{"title":"When Plans Change","question":"What did Rafi do when the wind changed his plan?"},{"title":"Working Together","question":"What did Hana notice that Rafi had missed?"},{"title":"Your Invention","question":"What would you build if you could combine two simple objects?"}]),
  createExpandedStory("library-behind-the-rain", "The Library Behind the Rain Curtain", "sage", "Mysterious, cozy and thoughtful", "Ages 5–9", "/src/assets/images/story_moons_button_1795111762375.jpg", "Mina follows a trail of book-shaped clues on a rainy afternoon and discovers a quiet reading room, a missing book, and the joy of helping a story find its way home.", [{"title":"Rain on the Window","timeOfDay":"Rainy Afternoon","imageAlt":"Mina looking through a rain-streaked window at a small neighborhood library across the lane.","paragraphs":["Mina loved the sound of rain, especially when she could read beside the window. But that afternoon every book on her shelf felt familiar. She wanted a new adventure, one that might begin somewhere ordinary and turn surprising.","Across the lane, the neighborhood library had pulled its green curtains halfway closed. A paper sign on the door said, “Open, even on rainy days.” Mina put on her yellow coat, told her father where she was going, and stepped carefully along the familiar pavement."]},{"title":"The Book on the Bench","timeOfDay":"Soft Rain","imageAlt":"A wrapped book resting on a wooden bench beneath a broad tree near the library door.","paragraphs":["Near the library entrance, Mina noticed a book wrapped in brown paper. A note on top read, “For the reader who notices.” She brought it inside and showed it to Mr Idris, the librarian, who smiled as though he had been expecting a visitor.","The book held no printed story. Its pages contained little drawings: a window, a blue umbrella, three steps, and a paper boat. Mina asked whether it was a puzzle. Mr Idris said, “Perhaps it is a reminder to look carefully before deciding what something means.”"]},{"title":"Three Clues and a Question","timeOfDay":"Afternoon","imageAlt":"Mina studying a hand-drawn page beside shelves of colorful picture books.","paragraphs":["The first drawing matched the library's side window. The second showed a blue umbrella hanging beside the returns desk. The third pointed to a little set of steps behind the children's shelves. Mina followed the clues, asking Mr Idris before entering each room.","At the steps she found a small wooden box. Inside was a library card and a message: “A book is missing. It belongs to someone who is learning to read.” Mina's excitement softened into concern. This was not a treasure hunt for a prize; someone was waiting for a book."]},{"title":"A Story with a Name","timeOfDay":"Late Afternoon","imageAlt":"Mina and Mr Idris checking a shelf while a child points to a book illustration.","paragraphs":["Mr Idris checked the library register. A young reader named Bilal had borrowed a book about a little fox, but it had not been returned. Mina remembered seeing the same fox on a picture card near the reading cushions.","They searched the shelves together and found the book tucked behind a large atlas. A bookmark inside carried Bilal's name and a tiny drawing of a fox. Mina was relieved. She asked whether she could help return it, and Mr Idris said they would wait until Bilal came with his family."]},{"title":"The Reader Returns","timeOfDay":"Early Evening","imageAlt":"A child receiving a picture book from the librarian while Mina smiles nearby.","paragraphs":["The rain became lighter. Soon Bilal arrived with his father, holding a dripping umbrella. Mr Idris showed him the book, and Bilal's whole face brightened. He had been worried that he would be blamed for losing it.","Mina told him where they had found it and said everyone misplaces things sometimes. Bilal opened to the page with the fox and began reading slowly. Mina listened without finishing his words for him. Each sentence belonged to him, and he deserved time to find it."]},{"title":"A Library Full of Doors","timeOfDay":"After the Rain","imageAlt":"Mina walking home with a new library book while puddles reflect the clearing sky.","paragraphs":["Before leaving, Mina asked Mr Idris about the drawings. He explained that the library sometimes used little clue books to help children explore, but the best discoveries were the people and stories they met along the way.","Mina chose a book about sea birds and carried it home beneath her coat. The rain had nearly stopped. She understood that a library had many doors: some opened into imaginary places, and some opened into kindness, patience, and a chance to help someone else."]}], [{"title":"Look Closely","question":"Which clue would you have followed first, and why?"},{"title":"Helping a Reader","question":"How did Mina make Bilal feel welcome when his book was found?"},{"title":"A Library Mystery","question":"What kind of gentle mystery would you create for a friend?"}]),
  createExpandedStory("umbrella-that-danced", "The Umbrella That Learned to Dance", "rose", "Playful, funny and encouraging", "Ages 4–8", "/src/assets/images/story_lost_lighthouse_1795111762336.jpg", "A bright red umbrella seems to turn every gust into a new dance. Theo learns that the best way through an unpredictable day is to notice, adjust, and help the people walking beside him.", [{"title":"A Red Umbrella","timeOfDay":"Cloudy Morning","imageAlt":"A bright red umbrella leaning beside a front door, with rain boots lined up underneath.","paragraphs":["Theo had a red umbrella with a wooden handle and one patch shaped like a star. He liked it because it was easy to spot among the umbrellas at school. On rainy mornings he opened it carefully, checked each rib, and stepped outside.","The umbrella had a habit of turning toward the wind. Theo thought it was being troublesome. His aunt said, “Perhaps it is trying to show you where the breeze is going.” Theo was not convinced, but he carried it along the sidewalk anyway."]},{"title":"The First Little Spin","timeOfDay":"Light Rain","imageAlt":"Theo holding the umbrella as a soft breeze turns its red canopy toward the street.","paragraphs":["At the corner, a breeze lifted the umbrella and turned it halfway around. Theo stopped, tightened his grip, and laughed when the star patch spun above his head. A woman carrying flowers smiled as the umbrella made a funny little bow.","Theo discovered that fighting every gust made his arms tired. He turned his body instead, keeping the umbrella between himself and the rain. The umbrella still moved, but now he moved with it. It felt less like a battle and more like a dance."]},{"title":"Flowers in a Puddle","timeOfDay":"Midday Rain","imageAlt":"A flower seller protecting a small bucket of blooms while Theo offers to help.","paragraphs":["Farther down the street, the flower seller was trying to move a bucket away from a spreading puddle. Her hands were full, and the rain was blowing sideways. Theo asked whether she would like him to hold the umbrella over the flowers while she lifted the bucket.","He stood carefully at the dry edge of the pavement and kept the umbrella steady. A gust nudged it toward the flowers, but Theo adjusted his feet and gave the seller enough room. She thanked him with a small yellow flower that had survived the rain."]},{"title":"A Dance for Two","timeOfDay":"Afternoon","imageAlt":"Theo walking beside a younger child, sharing the red umbrella along a wet path.","paragraphs":["On the way home Theo saw a younger child waiting beneath a narrow shop awning. The child's hood had slipped back, and the rain was soaking one sleeve. Theo asked the child’s grown-up nearby whether they wanted to share the umbrella until the bus stop.","They walked slowly together. The red canopy was not wide enough for rushing, so they matched their steps. Theo noticed that the umbrella tilted whenever one person hurried ahead. When they moved side by side, the rain stayed mostly outside."]},{"title":"The Windy Corner","timeOfDay":"Late Afternoon","imageAlt":"The red umbrella turned inside out for a moment as Theo and his aunt hold it safely on a sheltered porch.","paragraphs":["A stronger gust arrived near Theo's house and flipped the umbrella inside out. Theo did not yank it back. He and his aunt stepped beneath a porch, waited for the gust to pass, and folded the umbrella gently to check its frame.","One rib had loosened, but it could be repaired. Theo dried the canopy and helped his aunt tighten the small screw. He learned that a useful thing did not have to be perfect. It needed care, and sometimes it needed a rest."]},{"title":"The Umbrella's New Job","timeOfDay":"Evening","imageAlt":"The repaired red umbrella drying beside the door, with the little yellow flower in a glass.","paragraphs":["The next morning the umbrella stood beside the door, patched and ready. Theo placed the yellow flower in a glass of water and told his aunt about the flower seller and the child at the bus stop.","His aunt listened and smiled. “You thought the umbrella was learning to dance,” she said. “Perhaps you were learning too.” Theo looked at the star patch and laughed. He was ready for another rainy walk, with room beneath the canopy for someone else."]}], [{"title":"Adjusting to Change","question":"What did Theo do when the wind changed direction?"},{"title":"Sharing Space","question":"Why was it easier to walk together when Theo and the child matched their steps?"},{"title":"A Helpful Object","question":"What everyday object could you use to help someone?"}]),
  createExpandedStory("moons-lost-button", "The Moon’s Lost Button", "dusk", "Dreamy, gentle and cooperative", "Ages 4–8", "/src/assets/images/story_moons_button_1795111762375.jpg", "Laila imagines that the moon has misplaced a silver button. With her grandmother and neighbors, she discovers how a small act of making can bring a whole community together.", [{"title":"A Small Silver Shine","timeOfDay":"Evening","imageAlt":"Laila on a balcony looking at the moon while a silver button glints on the windowsill.","paragraphs":["Laila liked to look at the moon before bedtime. Some nights it was round and bright; other nights it was a thin curve resting above the rooftops. She drew its changing shape in a little notebook and gave each drawing a date.","One evening she found a silver button on the windowsill. It was smooth, round, and bright enough to catch the moonlight. Laila held it up and imagined that the moon had lost a button from its night coat. She wondered how anyone could return something to the sky."]},{"title":"Grandmother's Sewing Tin","timeOfDay":"Warm Lamplight","imageAlt":"An open sewing tin with thread spools, cloth scraps and a silver button beside it.","paragraphs":["Grandmother brought out her sewing tin. It held buttons of every size, a small pair of safe craft scissors, and scraps of fabric saved from old clothes. Laila asked whether they could sew a new coat for the moon.","Grandmother said the moon did not need a coat, but a neighbor might need a warm one. They decided to make a patchwork blanket for the community reading room, where children sat on cold evenings to share books."]},{"title":"The Patchwork Plan","timeOfDay":"Next Afternoon","imageAlt":"Laila arranging colorful fabric squares into a large pattern on the living-room floor.","paragraphs":["Laila chose blue fabric for the night sky, yellow for stars, and soft green for the garden. Grandmother showed her how to place the pieces in a pattern before sewing. The silver button became the center of one small square.","Their blanket looked lovely, but it was too small. Laila asked her neighbors whether they had spare fabric. One brought a red square from an old scarf; another offered a piece of lavender cotton. Each square came with a little story."]},{"title":"Stories in Every Stitch","timeOfDay":"Late Afternoon","imageAlt":"Neighbors sitting around a table, carefully sewing colorful squares together.","paragraphs":["As the neighbors worked, they told stories about the clothes their fabric came from. A red square had once been a child's favorite scarf. A blue one came from a curtain that had watched many birthdays.","Laila listened and learned that the blanket was becoming more than a warm covering. It held memories from different homes, joined together by careful stitches. When a seam came loose, nobody blamed anyone. They simply threaded the needle again and repaired it."]},{"title":"A Blanket for the Reading Room","timeOfDay":"Early Evening","imageAlt":"Children sitting beneath a patchwork blanket in a cozy reading room.","paragraphs":["The finished blanket was wide enough for the reading room. The neighbors carried it there together and spread it over the cushions. Children gathered around, pointing to colors and asking where each square had come from.","Laila placed a little card beside the silver-button square: “Made from many small pieces, with care from many hands.” The blanket made the room warmer, but the shared work made the neighbors feel closer too."]},{"title":"A Button in the Sky","timeOfDay":"Bedtime","imageAlt":"Laila looking up at the bright moon above the rooftops, with her sewing tin closed nearby.","paragraphs":["That night Laila looked at the moon again. It seemed as bright as before. She knew the moon had not really lost a button, but the silver circle on the blanket reminded her of the idea that began the day.","She wrote in her notebook, “Sometimes a missing thing is a chance to make something together.” Then she closed the cover, thanked Grandmother for teaching her patience, and let the moon keep its place above the quiet rooftops."]}], [{"title":"Many Small Pieces","question":"What made the patchwork blanket special beyond its colors?"},{"title":"Sharing Skills","question":"What is something you could make with another person?"},{"title":"A Story in an Object","question":"Choose an old object at home. What memory might it hold?"}]),
  createExpandedStory("pocket-sized-garden", "The Pocket-Sized Garden", "sage", "Tender, practical and hopeful", "Ages 5–9", "/src/assets/images/story_pocket_garden_1795111761850.jpg", "Lina turns an overlooked balcony corner into a garden of herbs and flowers. The story follows her through early mistakes, patient care, and the delight of growing something that can be shared.", [{"title":"A Tin of Seeds","timeOfDay":"Spring Morning","imageAlt":"Lina holding a small tin of seeds beside a sunny balcony with a few empty pots.","paragraphs":["Lina's grandmother gave her a tin no bigger than a lunch box. Inside were seeds for mint, basil, marigolds, and tiny purple flowers. “You do not need a large garden,” Grandmother said. “You need a place you can care for.”","Lina looked at the narrow balcony outside her apartment. It held a broom, two empty pots, and a chair with a wobbly leg. She wondered whether anything could grow there. Grandmother helped her move the broom, sweep the tiles, and find a bright corner."]},{"title":"The First Planting","timeOfDay":"Late Morning","imageAlt":"Lina pressing seeds into soft soil in small reused pots.","paragraphs":["They filled three reused pots with soil and planted the seeds at the depth written on each packet. Lina wanted to pour in all the water at once, but Grandmother showed her how to moisten the soil gently.","Lina made labels from old cardboard: MINT, BASIL, and FLOWERS. She placed them beside the pots and drew a little sun on each label. The balcony did not look like a garden yet, but it looked like a beginning."]},{"title":"Too Much Water","timeOfDay":"Two Days Later","imageAlt":"A pot with soggy soil and Lina checking the leaves with a worried expression.","paragraphs":["The next day Lina watered every pot again. Then she watered them once more because the afternoon was hot. By evening the soil was soggy, and one tiny seedling bent over like a tired traveller.","Lina felt disappointed. Grandmother did not scold her. They checked the soil together and learned that plants need water, but they also need air and time. Lina wrote a new note: “Check first. Then water.”"]},{"title":"A Garden Needs Neighbors","timeOfDay":"Warm Afternoon","imageAlt":"A neighbor child helping Lina tie a small plant support beside the balcony railing.","paragraphs":["A week later, little green shoots appeared. Lina was so excited that she called to her neighbor Amir across the courtyard. He had a small pot but no seeds, so Lina offered him half of the marigold packet.","Amir brought a clean jar to use as a watering can. Another neighbor gave them a smooth stone to hold down the labels when the wind blew. Their balcony garden was still small, but it was already teaching them to share."]},{"title":"A Visitor for the Leaves","timeOfDay":"Bright Morning","imageAlt":"A butterfly resting near marigold flowers while Lina and Amir watch from the balcony.","paragraphs":["As the days warmed, the first marigold opened. Its bright petals made the balcony look as if a little sun had settled beside the mint. A butterfly visited, then returned the next morning.","Lina and Amir began leaving a shallow dish of water in a safe shaded place for birds and insects. They checked it often and kept the balcony tidy. The garden was not only something to look at; it was a place to care for living things."]},{"title":"The Harvest Is Shared","timeOfDay":"Golden Evening","imageAlt":"Lina and her grandmother gathering mint leaves into a small bowl as the balcony glows at sunset.","paragraphs":["When the mint grew thick, Grandmother showed Lina how to snip a few leaves without pulling up the plant. They rinsed them and added them to a jug of cool water for the family.","Lina placed a small bunch beside the neighbor's door too. The pocket-sized garden had not become enormous, but it had made the balcony greener, brought neighbors together, and offered a little freshness to more than one home."]}], [{"title":"Patience","question":"What did Lina change after she watered the seeds too much?"},{"title":"Sharing Growth","question":"How did the garden become bigger than Lina's own balcony?"},{"title":"A Small Space","question":"What living thing could you care for in a small space?"}]),
  createExpandedStory("lighthouse-of-lost-toys", "The Lighthouse of Lost Toys", "dusk", "Nostalgic, brave and reassuring", "Ages 5–9", "/src/assets/images/story_lost_lighthouse_1795111762336.jpg", "Two siblings help the harbor keeper return toys that have washed up along the shore. A gentle coastal adventure about safety, memories, and caring for what matters to other people.", [{"title":"The Harbor Keeper's Shelf","timeOfDay":"Clear Morning","imageAlt":"A small harbor with a lighthouse, fishing boats and a shelf of found objects inside a warm keeper's room.","paragraphs":["Samir and June visited the harbor with their aunt every Sunday. They liked watching the boats return and counting the gulls above the water. Near the lighthouse stood a little keeper's cottage with a shelf full of curious things.","There were buttons, a striped sock, a wooden spoon, and three toy boats. The harbor keeper, Mr Vale, explained that the tide sometimes carried small objects to the shore. He kept them safe until their owners could be found."]},{"title":"A Boat with a Name","timeOfDay":"Late Morning","imageAlt":"A small wooden toy boat with the name NORA painted on its side, resting on a clean towel.","paragraphs":["One morning Samir spotted a toy boat with NORA painted across its side. A tiny blue flag still clung to its mast. June wondered whether it belonged to a child who lived near the harbor.","Mr Vale said they could help make a notice, but they must stay on the public path and never climb onto the rocks or go near the water without an adult. Samir and June agreed. Their job was to help, not to take risks."]},{"title":"The Notice Board","timeOfDay":"Noon","imageAlt":"The siblings pinning a colorful found-toy notice to a community board beside the harbor.","paragraphs":["They drew the boat carefully on a sheet of paper and wrote where it had been found. Mr Vale checked the note before they pinned it to the community board. June added, “Please tell the keeper if this is yours.”","As they stepped back, a small boy stopped to look. He did not recognize the boat, but he pointed to a soft toy rabbit on the shelf. His little sister had been missing a rabbit with one floppy ear since the weekend."]},{"title":"A Rabbit's Return","timeOfDay":"Afternoon","imageAlt":"A young child happily receiving a soft toy rabbit from the harbor keeper inside the cottage.","paragraphs":["The boy brought his sister the next day. She held the rabbit close and showed June the stitched blue patch on its paw. It matched the toy on the shelf. Her eyes filled with relief, and she thanked Mr Vale for keeping it safe.","June realized that a toy could look ordinary to someone else and still be precious to the person who had lost it. She and Samir began asking the keeper about each found object, careful not to guess who owned it."]},{"title":"The Lighthouse List","timeOfDay":"Late Afternoon","imageAlt":"Samir and June creating a list of found toys with the harbor keeper at a wooden desk.","paragraphs":["Mr Vale gave them a notebook for the found-toy list. They wrote a description, the date, and where each item had been discovered. They did not write private information on the public board; anyone who claimed an item could describe a matching detail.","The list made the shelf easier to manage. The children also learned that some objects could not be returned because no one knew their owners. Those were cleaned and placed in a small box for a community toy-sharing day."]},{"title":"A Light That Guides Home","timeOfDay":"Sunset","imageAlt":"The lighthouse shining over the harbor while children and families gather for a small toy-sharing table.","paragraphs":["At sunset, the lighthouse lamp began its slow sweep over the harbor. Samir and June watched from the safe path beside their aunt. The beam did not bring toys home by itself, but it reminded them of the keeper's patient work.","At the next community gathering, families recognized several toys and shared others with children who needed them. June placed the notebook back on the shelf. The lighthouse kept shining, and the little room kept helping lost things find a place."]}], [{"title":"Keep It Safe","question":"Why did the children stay on the public path and ask an adult for help?"},{"title":"What Is Precious","question":"How did June learn that an ordinary toy might be important to someone?"},{"title":"Returning Something","question":"Have you ever found something that belonged to another person? What did you do?"}]),
  createExpandedStory("girl-who-tuned-the-wind", "The Girl Who Tuned the Wind", "sky", "Musical, calm and uplifting", "Ages 5–9", "/src/assets/images/story_clockwork_kite_1795111724929.jpg", "Amira notices the different sounds made by the breeze around her home. With her grandfather and classmates, she turns careful listening into a shared music project that welcomes everyone.", [{"title":"A Window Full of Sounds","timeOfDay":"Fresh Morning","imageAlt":"Amira by an open window with curtains moving and trees swaying outside.","paragraphs":["Amira liked sounds that changed slowly. She could tell when the wind moved through the trees because the leaves made a soft shiver. When it passed the window, the curtain lifted like a sail and settled again.","Her grandfather used to make simple instruments from safe household materials. One morning Amira asked whether they could make something that played the wind. Grandfather said they could try, as long as they built it carefully and hung it where it could not fall."]},{"title":"Testing the First Chime","timeOfDay":"Late Morning","imageAlt":"A row of light wooden chimes hanging from a sheltered porch beam.","paragraphs":["They tied light wooden pieces to a strong cord and hung them beneath the porch roof. The first breeze made a dull clunk. The second made a gentle tap. Amira wrote down what she heard, then changed the length of one piece.","Grandfather showed her how a small change in length could change the note. They tested the chime several times and checked every knot. Amira liked that the instrument was not finished in one afternoon. It improved when she listened closely."]},{"title":"A New Classmate","timeOfDay":"School Afternoon","imageAlt":"Amira sitting beside a new classmate named Rania, who watches the class music activity.","paragraphs":["At school a new classmate named Rania sat quietly near the music corner. The class was preparing a small performance, but Rania did not want to play the loud drum. Amira wondered whether she might prefer a softer part.","She asked Rania what sounds she liked. Rania said she enjoyed gentle tapping and the rhythm of rain on the roof. Amira remembered her wind chime and asked the teacher whether they could make a quieter instrument together."]},{"title":"Music for Many Ears","timeOfDay":"After School","imageAlt":"Amira and Rania testing gentle chimes, shakers and a soft wooden tapping instrument.","paragraphs":["The teacher helped them choose light chimes, a padded tapping block, and a shaker filled with a small amount of rice. They tested the volume before the performance and made a quiet corner where anyone could listen without standing in the crowd.","Rania chose the tapping block and found a steady rhythm. Amira played the chimes only when the music left space for them. The two girls learned that a good group performance was not about making every sound louder; it was about letting each part be heard."]},{"title":"The Wind Joins In","timeOfDay":"Golden Afternoon","imageAlt":"Children performing in a school courtyard while a gentle breeze moves paper decorations.","paragraphs":["On the day of the performance, the breeze moved through the courtyard. Amira's handmade chimes were part of the opening, but the children did not depend on the weather to make music. Rania began the gentle rhythm, and the others followed.","When the wind made the chimes ring softly, everyone smiled. When it grew still, the class continued with their own instruments. Their music had room for quiet and sound, just as the group had room for different children and different ways of joining in."]},{"title":"A Tune to Remember","timeOfDay":"Evening","imageAlt":"Amira and her grandfather standing under the porch as the wind chime rings gently.","paragraphs":["At home Amira hung the finished chime beneath the sheltered porch beam. She checked that it was secure and out of the way. Whenever the breeze arrived, the wooden pieces made a soft note that reminded her of Rania's steady rhythm.","Grandfather asked what she had learned. Amira answered, “The wind has many voices, and people do too. We have to listen before we decide what belongs in the music.” The chime rang once more, like a small thank-you."]}], [{"title":"Listening First","question":"What did Amira ask Rania before suggesting an instrument?"},{"title":"Making Room","question":"How did the class make its performance welcoming to different children?"},{"title":"Sounds Around You","question":"What gentle sound would you like to turn into a musical instrument?"}]),
  createExpandedStory("map-to-tomorrow", "The Map to Tomorrow", "clay", "Encouraging, brave and open-hearted", "Ages 5–9", "/src/assets/images/story_tomorrow_map_1795111761513.jpg", "Mateo finds a map made of blank squares. Each square fills when he tries something new, asks for help, or makes a kind choice—until he learns that tomorrow is built one small step at a time.", [{"title":"A Map Without Roads","timeOfDay":"Saturday Morning","imageAlt":"Mateo opening a folded map covered in neat empty squares at the kitchen table.","paragraphs":["Mateo found the map inside a drawer beneath old postcards. It had no rivers, roads, or mountain names. Instead, the paper was divided into small empty squares, each with a pale border and a tiny number.","He asked his mother what the map was for. She said it had belonged to his uncle when he was young. “He used it to remember things he wanted to try,” she explained. Mateo liked that idea, though he was not sure where to begin."]},{"title":"The First Square","timeOfDay":"Monday at School","imageAlt":"Mateo sharing a blue crayon with a classmate at a classroom table.","paragraphs":["On Monday the teacher asked the class to draw a place they liked. Mateo wanted the brightest blue crayon, but another child was still using it. He waited, then asked whether they could share it when the first drawing was finished.","The child passed him the crayon a few minutes later. Mateo colored a wide river and drew two small boats. At home he filled the first square on the map with a picture of two hands passing a crayon."]},{"title":"A Try That Feels Difficult","timeOfDay":"Tuesday Afternoon","imageAlt":"Mateo standing beside a beginner bicycle on a quiet, safe path with a grown-up nearby.","paragraphs":["The next square was for something Mateo had been afraid to try: riding his bicycle without the training wheels. His father walked beside him on a quiet, flat path and reminded him that he could stop whenever he needed.","Mateo wobbled, put one foot down, and tried again. He did not ride far that day, but he learned how to start and how to stop safely. He drew a small bicycle in the second square and wrote, “I practiced.”"]},{"title":"A Rainy Surprise","timeOfDay":"Wednesday Afternoon","imageAlt":"Mateo and a friend jumping in shallow puddles beneath a cloudy sky after checking with an adult.","paragraphs":["On Wednesday a sudden shower changed the afternoon plan. Mateo had hoped to visit the playground, but the path became wet. His neighbor Leila looked disappointed too, so Mateo invited her to build paper boats at the kitchen table with a grown-up nearby.","They folded the boats carefully and floated them in a shallow basin. One boat leaned to the side and filled with water. Instead of becoming upset, they changed the folds and tested a new design. Mateo filled another square with a silver rain cloud."]},{"title":"A Square for Saying Sorry","timeOfDay":"Thursday Evening","imageAlt":"Mateo speaking gently with Leila beside a table where their paper boats are lined up.","paragraphs":["The next day Mateo spoke too quickly when Leila moved one of his boats. He said it was ruined before she could explain that she had been trying to keep it from falling. Leila went quiet, and Mateo knew his words had hurt her.","He returned and said he was sorry for blaming her. Leila explained what she had done, and they repaired the boat together. Mateo drew two people beside a repaired paper boat. This square mattered because it reminded him that a good map included making things right."]},{"title":"Tomorrow Is Not Empty","timeOfDay":"Friday Evening","imageAlt":"Mateo adding one final drawing to the map while a new blank square remains open.","paragraphs":["By Friday the map held a crayon, a bicycle, a rain cloud, and two friends repairing a paper boat. Several squares were still empty. Mateo no longer thought of them as missing pieces. They were invitations to keep learning.","He folded the map and placed it beside his bed. Tomorrow might bring a new friend, a new challenge, or an ordinary day with one kind choice. Mateo understood that he did not need to know every road ahead. He only needed to take the next thoughtful step."]}], [{"title":"Small Courage","question":"Which square on Mateo's map would have been hardest for you to fill?"},{"title":"Making Things Right","question":"Why was saying sorry an important part of Mateo's map?"},{"title":"Your Tomorrow Map","question":"What small thing would you like to try this week?"}]),
  createExpandedStory("lantern-makers-promise", "The Lantern Maker’s Promise", "gold", "Warm, responsible and inspiring", "Ages 5–9", "/src/assets/images/scene_5_evening_gratitude_1795078345039.jpg", "Yusuf apprentices with a lantern maker who teaches him that a promise is more than beautiful words. When a neighborhood celebration approaches, Yusuf learns to work carefully, speak honestly, and finish what he begins.", [{"title":"The Workshop of Warm Light","timeOfDay":"Late Afternoon","imageAlt":"A small lantern workshop with colored glass, safe tools, and brass frames arranged on a workbench.","paragraphs":["Yusuf's uncle made lanterns for the neighborhood. His workshop was filled with colored glass, brass frames, paper patterns, and tiny bells that chimed whenever the door opened. Yusuf loved the way sunlight passed through the finished lanterns.","One afternoon his uncle invited him to help prepare for the community evening. Yusuf would polish the frames and check the labels. “A lantern is made to be carried safely,” his uncle said. “Beauty matters, but care matters first.”"]},{"title":"A Promise Before the Work","timeOfDay":"Morning Workshop","imageAlt":"Yusuf writing a checklist beside a row of unfinished lantern frames.","paragraphs":["Yusuf promised to finish six lanterns by Friday. He imagined how proud everyone would be when the lights were ready. His uncle helped him make a simple checklist: polish each frame, check each handle, and test each latch before packing.","The list looked easy, so Yusuf began quickly. He polished the first two frames and moved on without checking the handles. His uncle gently reminded him that a promise was not complete just because the exciting part was finished."]},{"title":"The Loose Handle","timeOfDay":"Midday","imageAlt":"Yusuf inspecting a lantern handle with his uncle, noticing a small loose fitting.","paragraphs":["When Yusuf lifted the third lantern, its handle shifted. He stopped at once and placed it back on the table. If he had packed it without checking, someone might have carried it unsafely.","Yusuf felt embarrassed. “I said I would finish six,” he admitted. His uncle answered, “Then tell the truth about what is finished and what still needs work.” Yusuf marked the handle for repair and began checking every lantern from the beginning."]},{"title":"Asking for Help","timeOfDay":"Late Afternoon","imageAlt":"Yusuf and a neighbor carefully sorting safe lantern parts on a wide workbench.","paragraphs":["The handle needed a small fitting that the workshop did not have. Yusuf wanted to hide the delay, but he remembered his uncle's advice. He explained the problem to the neighbor who helped with repairs and asked whether they could find the right part.","The neighbor brought a spare fitting and showed Yusuf how to secure it. Yusuf thanked him and added the repair to his checklist. The work took longer, but now every lantern could be checked properly."]},{"title":"The Night of the Lanterns","timeOfDay":"Community Evening","imageAlt":"A neighborhood courtyard glowing with safely placed lanterns as families gather together.","paragraphs":["On Friday evening the lanterns were ready. Yusuf and his uncle placed them on sturdy stands and checked that each one was secure. The community gathered as the sky darkened, and the colored panels made soft patterns on the courtyard walls.","Yusuf did not boast about finishing first. He felt proud because he had checked every detail and spoken honestly when he needed help. His uncle handed him the final checklist, now complete, and said, “A promise shines brightest when our actions match our words.”"]},{"title":"A Promise to Remember","timeOfDay":"Quiet Night","imageAlt":"Yusuf cleaning the workshop and hanging the checklist beside the door for next time.","paragraphs":["After the gathering, Yusuf helped pack the lanterns away. He cleaned the workbench and returned the tools to their places. He was tired, but the workshop felt peaceful because nothing had been rushed or hidden.","Before leaving, he pinned the checklist beside the door. The next time someone made a promise in the workshop, they would have a reminder: begin with care, ask for help when needed, and be truthful about what remains to be done."]}], [{"title":"A Promise Kept","question":"What did Yusuf do when he discovered the loose handle?"},{"title":"Honesty","question":"Why was telling the truth better than pretending the lanterns were ready?"},{"title":"Your Checklist","question":"What is one task you could finish carefully this week?"}]),
  createExpandedStory("river-remembered-names", "The River That Remembered Names", "sage", "Reflective, caring and adventurous", "Ages 5–9", "/src/assets/images/story_pocket_garden_1795111761850.jpg", "Mariam joins her grandfather and neighbors for a river-care morning. As they collect litter and listen to stories about the water, she discovers that looking after a place also means remembering the people and creatures who depend on it.", [{"title":"The River Walk","timeOfDay":"Early Morning","imageAlt":"Mariam and her grandfather walking along a calm river path with birds in the reeds.","paragraphs":["Mariam visited the river with her grandfather whenever the weather was cool. He knew where the reeds grew thick and where small fish flashed beneath the water. He also remembered how the river path had changed since he was young.","One morning he carried two pairs of gloves and a reusable bag. The neighborhood was holding a river-care walk. Mariam asked whether they were going to catch fish. Grandfather said, “Today we are helping the river by taking away what does not belong here.”"]},{"title":"Names in the Notebook","timeOfDay":"Morning","imageAlt":"Grandfather showing Mariam a notebook with drawings of birds, plants and river landmarks.","paragraphs":["Grandfather brought a notebook filled with drawings and names: kingfisher, reed, water lily, turtle, and willow. Beside each name he had written where he had seen it. Mariam asked why he kept such careful notes.","“A place is easier to care for when we notice who lives there,” he said. Mariam looked more closely at the riverbank. She noticed a bird balancing on a reed and tiny tracks in the wet sand."]},{"title":"A Safe Way to Help","timeOfDay":"Mid-Morning","imageAlt":"Mariam and adults using gloves and litter grabbers on the dry path, away from the water's edge.","paragraphs":["The volunteers gathered on the dry path and listened to the organizer's safety instructions. Children stayed with their grown-ups, used gloves and grabbers, and never entered the water. Mariam liked having a clear job she could do safely.","She found a plastic wrapper caught in dry grass and placed it in the collection bag. An adult picked up a larger piece nearby. They separated recyclable items where the collection team had asked them to, and left plants and animals undisturbed."]},{"title":"A Memory Beside the Reeds","timeOfDay":"Late Morning","imageAlt":"An older neighbor describing the river while Mariam draws a bird in her notebook.","paragraphs":["An older neighbor named Mrs Rahman joined the group. She remembered seeing more birds near the bend when she was young. She told Mariam how her family used to sit beneath the willow and listen to the water after a hot day.","Mariam drew the willow in her notebook and wrote Mrs Rahman's memory beside it. The river had not kept a written record, but people had carried its stories with them. Mariam realized that caring for the river also meant listening to those who knew it."]},{"title":"A Place for Tomorrow","timeOfDay":"Afternoon","imageAlt":"Neighbors placing a simple sign about keeping the river path clean beside a community notice board.","paragraphs":["By midday the path looked clearer. The volunteers did not claim they had solved every problem, but they made a plan to return and keep the area clean. The organizer placed a small sign at the notice board reminding visitors to take their rubbish home.","Mariam and Grandfather added the names of three birds to the notebook. They left space for future observations. A river changed with rain, seasons, and people; caring for it would need patience, not a single morning of work."]},{"title":"The River's New Page","timeOfDay":"Sunset","imageAlt":"Mariam and her grandfather watching the river from the safe path as the evening light reflects on the water.","paragraphs":["At sunset Mariam returned to the path with Grandfather. The water reflected the sky, and the reeds moved gently. She listened for the kingfisher, but did not see it. Grandfather said that was all right; nature did not appear on demand.","Mariam opened the notebook to a clean page and wrote, “Today we helped make room for the river's neighbors.” She knew she would come back to observe, learn, and help again. The river's names were not just words; they were reminders of lives connected to the water."]}], [{"title":"Noticing Nature","question":"Which river neighbor did Mariam notice first?"},{"title":"Safe Helping","question":"Why did the children stay on the path and follow the adults' instructions?"},{"title":"A Place You Love","question":"What place near your home could use gentle care?"}]),
  createExpandedStory("little-train-platform-nine", "The Little Train at Platform Nine", "clay", "Comforting, observant and full of heart", "Ages 5–9", "/src/assets/images/story_tomorrow_map_1795111761513.jpg", "Ilyas rides a little local train with his grandmother and notices a traveler who is unsure where to go. A warm journey about paying attention, asking before helping, and making a new place feel less strange.", [{"title":"A Ticket with a Blue Line","timeOfDay":"Morning Station","imageAlt":"Ilyas holding a train ticket beside his grandmother on a quiet station platform.","paragraphs":["Ilyas loved train stations. He liked the signs, the gentle announcements, and the way a train waited with its doors closed until the right moment. His grandmother promised they would ride the local train to visit his aunt.","Their tickets had a blue line printed along the edge. Grandmother showed him the platform number and reminded him to stay close, stand behind the safety line, and wait until the train had stopped before approaching the doors."]},{"title":"The Traveler with the Paper Map","timeOfDay":"Platform Nine","imageAlt":"A traveler holding a folded paper map and looking between two station signs.","paragraphs":["At Platform Nine, Ilyas noticed a traveler holding a paper map. The traveler looked at one sign, then another, and turned the map upside down. Ilyas wondered whether he should help, but Grandmother reminded him to ask first.","Ilyas said, “Excuse me, would you like help finding the right platform?” The traveler smiled with relief. He was looking for the station where the city bus connection waited. Grandmother checked the sign with him and made sure they had the correct information."]},{"title":"An Announcement to Hear","timeOfDay":"Inside the Train","imageAlt":"Ilyas and Grandmother seated safely inside the train while the traveler checks the route map.","paragraphs":["When the train arrived, everyone let passengers step off before boarding. Ilyas and Grandmother found their seats. The traveler sat nearby and listened to the station announcements, still checking the map carefully.","Ilyas wanted to keep talking, but he noticed the traveler needed to hear the announcement. He lowered his voice and looked out the window. He learned that helping sometimes meant giving someone space to concentrate, not filling every quiet moment with words."]},{"title":"A Stop They Almost Missed","timeOfDay":"Mid-Journey","imageAlt":"The train slowing at a station while Grandmother and Ilyas compare the route map to the signs.","paragraphs":["A few stops later the train slowed, and the traveler stood up too soon. Grandmother checked the route map and gently pointed out that his connection was at the next station, not this one. He thanked her and sat down again.","Ilyas felt proud that he had noticed someone who needed help, but Grandmother reminded him that they had checked the signs together. “We do not have to guess,” she said. “We can ask, read carefully, and help one another find the right way.”"]},{"title":"A Goodbye at the Right Stop","timeOfDay":"Afternoon Station","imageAlt":"The traveler thanking Ilyas and Grandmother beside a station information sign.","paragraphs":["At the next station the traveler thanked them and stepped off after the train had stopped. A station worker pointed him toward the bus connection. Ilyas waved from the window as the doors closed.","The traveler waved back. Ilyas realized that a few kind words had made a confusing journey feel easier. He did not know the traveler's name or where he was going, but he hoped the rest of the trip would go smoothly."]},{"title":"The Journey Home","timeOfDay":"Evening Train","imageAlt":"Ilyas resting beside Grandmother on the return train as the city lights begin to glow.","paragraphs":["After visiting his aunt, Ilyas and Grandmother took the train home. He watched the lights pass and thought about all the people traveling for different reasons: to work, to visit family, to learn, and to begin again somewhere new.","Grandmother asked what he had enjoyed most. Ilyas said, “The train, of course. And helping someone find the right stop.” He placed the blue-edged ticket in his notebook. It reminded him that every journey felt better when people looked out for one another."]}], [{"title":"Ask Before Helping","question":"Why did Ilyas ask the traveler whether he wanted help?"},{"title":"Careful Directions","question":"Why did Grandmother check the station signs instead of guessing?"},{"title":"A Kind Journey","question":"What could you do to help someone feel welcome in an unfamiliar place?"}])
];

function createExpandedStory(
  id: string,
  title: string,
  hue: StoryHue,
  vibe: string,
  ageRange: string,
  coverImage: string,
  description: string,
  pages: Array<{
    title: string;
    timeOfDay: string;
    imageAlt: string;
    paragraphs: string[];
  }>,
  prompts: Array<{ title: string; question: string }>
): StoryRecord {
  return {
    id,
    title,
    subtitle: description,
    authorName: 'Featured Story',
    ageRange,
    description,
    coverImage,
    hue,
    vibe,
    tags: ['Children story', 'Illustrated storybook', 'Read-aloud', 'Family storytime', 'Kindness and character'],
    prompts,
    chapters: pages.map((page, index) => ({
      id: `${id}-chapter-${index + 1}`,
      chapterNumber: index + 1,
      title: page.title,
      timeOfDay: page.timeOfDay,
      imageSrc: coverImage,
      imageAlt: page.imageAlt,
      caption: `Chapter ${index + 1} — ${page.imageAlt}`,
      visualNote: page.imageAlt,
      paragraphs: page.paragraphs.map((text, paragraphIndex) => ({
        id: `${id}-chapter-${index + 1}-paragraph-${paragraphIndex + 1}`,
        text,
      })),
    })),
    createdAt: '2026-11-20T00:00:00.000Z',
    isBuiltIn: true,
  };
}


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
