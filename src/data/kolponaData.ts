import { KolponaProduct, ProductDepartment } from '@/types/story';

export const KOLPONA_IMAGES = {
  heroStudio: '/src/assets/images/kolpona_hero_studio_1796853424731.jpg',
  bambooLamp: '/src/assets/images/kolpona_bamboo_alo_lamp_1796853425452.jpg',
  memoryBox: '/src/assets/images/kolpona_wood_smritir_baksho_1796853425028.jpg',
  amarGolpo: '/src/assets/images/kolpona_amar_golpo_book_1796853426799.jpg',
  chhotoPrithibi: '/src/assets/images/kolpona_chhoto_prithibi_diorama_1796853425460.jpg',
  customGiftBox: '/src/assets/images/kolpona_custom_gift_collection_1796853427056.jpg',
  courtyardScene: '/src/assets/images/scene_1_courtyard_garden_1795078342910.jpg',
  mayaCrayons: '/src/assets/images/maya_1_pocket_crayons_1795082931538.jpg',
  pocketGarden: '/src/assets/images/story_pocket_garden_1795111761850.jpg',
};

export interface DepartmentMeta {
  id: ProductDepartment;
  index: string;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  itemsEn: string[];
  itemsBn: string[];
  image: string;
}

export const KOLPONA_DEPARTMENTS: DepartmentMeta[] = [
  {
    id: 'stories',
    index: '01',
    titleEn: 'Stories & Illustration',
    titleBn: 'গল্প ও অলংকরণ',
    summaryEn:
      'Personalized children’s books, family portraits, wedding stories, and custom art prints.',
    summaryBn:
      'শিশুদের কাস্টম গল্পের বই, পারিবারিক পোর্ট্রেট, বিয়ে ও বার্ষিকীর গল্প এবং বিশেষ চিত্রকর্ম।',
    itemsEn: [
      'Custom illustrated children’s books',
      'Personalized family portraits',
      'Wedding & anniversary keepsake stories',
      'Greeting cards & archival art prints',
    ],
    itemsBn: [
      'ব্যক্তিগতকৃত শিশুতোষ গল্পের বই',
      'কাস্টম পারিবারিক পোর্ট্রেট',
      'বিয়ে ও বার্ষিকীর স্মৃতিগল্প',
      'শুভেচ্ছা কার্ড ও আর্ট প্রিন্ট',
    ],
    image: KOLPONA_IMAGES.amarGolpo,
  },
  {
    id: 'bamboo',
    index: '02',
    titleEn: 'Bamboo Studio',
    titleBn: 'বাঁশের কারুশিল্প',
    summaryEn:
      'Hand-woven lamps, organizers, wall accents, and natural packaging crafted from seasoned bamboo.',
    summaryBn:
      'সিজনড বাঁশ দিয়ে হাতে বোনা ল্যাম্পশেড, ঝুড়ি, ডেস্ক অর্গানাইজার এবং প্রাকৃতিক গিফট প্যাকেজিং।',
    itemsEn: [
      'Woven table lamps & pendant shades',
      'Storage baskets & desk organizers',
      'Woven wall art panels',
      'Reusable bamboo gift packaging',
    ],
    itemsBn: [
      'হাতে বোনা টেবিল ও ঝুলন্ত ল্যাম্প',
      'স্টোরেজ ঝুড়ি ও ডেস্ক অর্গানাইজার',
      'বাঁশের দেয়াল সজ্জা',
      'পরিবেশবান্ধব উপহারের বক্স',
    ],
    image: KOLPONA_IMAGES.bambooLamp,
  },
  {
    id: 'woodcraft',
    index: '03',
    titleEn: 'Woodcraft Studio',
    titleBn: 'কাঠের সৃষ্টি',
    summaryEn:
      'Small-batch teak and mahogany keepsake boxes, miniature dioramas, wooden toys, and desk accents.',
    summaryBn:
      'সেগুন ও মেহগনি কাঠে খোদাই করা স্মৃতির বাক্স, মিনিয়েচার ডায়োরামা, কাঠের খেলনা ও ডেস্ক অনুষঙ্গ।',
    itemsEn: [
      'Engraved wooden memory boxes',
      'Miniature architectural dioramas',
      'Hand-finished wooden figurines & toys',
      'Engraved desk stands & pen trays',
    ],
    itemsBn: [
      'খোদাই করা কাঠের স্মৃতির বাক্স',
      'মিনিয়েচার দৃশ্য ও মডেল',
      'হাতে তৈরি কাঠের খেলনা ও ফিগারিন',
      'নাম-খোদাই করা ডেস্ক অনুষঙ্গ',
    ],
    image: KOLPONA_IMAGES.memoryBox,
  },
  {
    id: 'gifts',
    index: '04',
    titleEn: 'Custom Gifts',
    titleBn: 'কাস্টম উপহার সংগ্রহ',
    summaryEn:
      'Our signature blend: a personal illustrated story paired inside a handcrafted wooden or bamboo piece.',
    summaryBn:
      'কল্পনার অনন্য সংগ্রহ: প্রিয়জনের গল্প ও ছবির সাথে হাতে তৈরি কাঠ বা বাঁশের স্মারকের মেলবন্ধন।',
    itemsEn: [
      'Storybook & carved wooden toy sets',
      'Eid, Pohela Boishakh & wedding boxes',
      'Anniversary memory box collections',
      'Bespoke corporate & family gift hampers',
    ],
    itemsBn: [
      'গল্পের বই ও কাঠের খেলনা সেট',
      'ঈদ, পহেলা বৈশাখ ও বিয়ের গিফট বক্স',
      'বার্ষিকীর স্মৃতির বাক্স সংগ্রহ',
      'পরিবার ও কর্পোরেট কাস্টম হ্যাম্পার',
    ],
    image: KOLPONA_IMAGES.customGiftBox,
  },
];

export const KOLPONA_PRODUCTS: KolponaProduct[] = [
  {
    id: 'alo-bamboo-lamp',
    department: 'bamboo',
    collectionName: 'Alo Collection',
    nameEn: 'Alo Woven Bamboo Table Lamp',
    nameBn: 'আলো — হাতে বোনা বাঁশের টেবিল ল্যাম্প',
    subtitleEn: 'Warm geometric latticework on seasoned teak base',
    subtitleBn: 'সেগুন কাঠের বেস ও বাঁশের জালিকায় উষ্ণ আলো',
    descriptionEn:
      'Hand-woven by rural artisans using treated, moisture-protected bamboo strips mounted on a hand-sanded solid teak plinth with warm LED fitting and braided fabric cord.',
    descriptionBn:
      'প্রাকৃতিকভাবে সিজন ও আর্দ্রতা-নিরোধক করা বাঁশের ফালি দিয়ে বোনা ল্যাম্পশেড, নিচে মসৃণ সেগুন কাঠের বেস এবং নিরাপদ ওয়ার্ম এলইডি ফিটিং।',
    priceBdt: 2450,
    leadTimeEn: '5–7 working days',
    leadTimeBn: '৫–৭ কার্যদিবস',
    materialsEn: 'Seasoned Muli bamboo, solid teak wood, warm 2700K LED bulb included',
    materialsBn: 'সিজনড মুলি বাঁশ, সেগুন কাঠ, ওয়ার্ম ২৭০০কে এলইডি বাল্বসহ',
    dimensionsEn: 'Height 28 cm × Diameter 18 cm · Weight 720 g',
    dimensionsBn: 'উচ্চতা ২৮ সেমি × ব্যাস ১৮ সেমি · ওজন ৭২০ গ্রাম',
    careEn: 'Dust gently with a dry soft cloth. Keep away from direct rain or damp bathrooms.',
    careBn: 'শুকনো নরম কাপড় দিয়ে মুছুন। সরাসরি পানি বা অতিরিক্ত আর্দ্রতা থেকে দূরে রাখুন।',
    availability: 'made-to-order',
    optionsEn: ['Natural Honey Bamboo', 'Smoked Amber Finish', 'Custom Name Plate on Base'],
    optionsBn: ['প্রাকৃতিক বাঁশ রঙ', 'স্মোকড অ্যাম্বার ফিনিশ', 'বেসে নাম খোদাইসহ'],
    image: KOLPONA_IMAGES.bambooLamp,
  },
  {
    id: 'smritir-baksho-box',
    department: 'woodcraft',
    collectionName: 'Smritir Baksho',
    nameEn: 'Smritir Baksho Engraved Memory Box',
    nameBn: 'স্মৃতির বাক্স — খোদাই করা কাঠের বক্স',
    subtitleEn: 'Botanical carving with custom illustrated memory cards',
    subtitleBn: 'লতাপাতার খোদাই ও হাতে আঁকা স্মৃতি কার্ডসহ',
    descriptionEn:
      'A solid mahogany keepsake chest fitted with antique brass hardware, holding 8 thick cotton-paper cards with your custom date, initials, and floral watercolor motif.',
    descriptionBn:
      'পিতলের ক্ল্যাস্পযুক্ত মেহগনি কাঠের স্মৃতির বাক্স, ভেতরে কাস্টম তারিখ ও নামে সাজানো ৮টি কটন-পেপার জলরঙের স্মৃতি কার্ড।',
    priceBdt: 2850,
    isStartingPrice: true,
    leadTimeEn: '6–8 working days',
    leadTimeBn: '৬–৮ কার্যদিবস',
    materialsEn: 'Seasoned mahogany, beeswax oil finish, brass clasp, 300gsm cotton cards',
    materialsBn: 'সিজনড মেহগনি কাঠ, প্রাকৃতিক মোম ফিনিশ, পিতলের লক, ৩০০ জিএসএম কার্ড',
    dimensionsEn: '24 cm × 17 cm × 9 cm · Weight 950 g',
    dimensionsBn: '২৪ সেমি × ১৭ সেমি × ৯ সেমি · ওজন ৯৫০ গ্রাম',
    careEn: 'Wipe with a dry linen cloth; nourish wood once a year with natural beeswax.',
    careBn: 'শুকনো সুতি কাপড়ে পরিষ্কার করুন; বছরে একবার প্রাকৃতিক মোম ব্যবহার করতে পারেন।',
    availability: 'made-to-order',
    optionsEn: ['Standard Botanical Engraving', 'Couple / Wedding Monogram', 'Bengali Calligraphy Lid'],
    optionsBn: ['লতাপাতা নকশা', 'দম্পতি/বিয়ের মনোগ্রাম', 'বাংলা ক্যালিগ্রাফি ঢাকনা'],
    image: KOLPONA_IMAGES.memoryBox,
  },
  {
    id: 'amar-golpo-storybook',
    department: 'stories',
    collectionName: 'Amar Golpo',
    nameEn: 'Amar Golpo Personalized Hardcover Storybook',
    nameBn: 'আমার গল্প — ব্যক্তিগতকৃত হার্ডকভার গল্পের বই',
    subtitleEn: 'Your child or loved one as the illustrated hero',
    subtitleBn: 'আপনার প্রিয়জনকে ঘিরে হাতে আঁকা গল্পের বই',
    descriptionEn:
      'We illustrate and bind a 24-page hardcover book tailored around your child’s name, appearance, family members, and bedtime values—available in Bengali, English, or bilingual edition.',
    descriptionBn:
      'শিশুর নাম, চেহারা, পরিবার ও পছন্দের মূল্যবোধ নিয়ে ২৪ পৃষ্ঠার হার্ডকভার গল্পের বই—বাংলা, ইংরেজি অথবা দ্বিভাষিক সংস্করণে।',
    priceBdt: 1950,
    isStartingPrice: true,
    leadTimeEn: '7–10 working days',
    leadTimeBn: '৭–১০ কার্যদিবস',
    materialsEn: 'Linen-textured hardcover, 170gsm matte archival art paper, brass bookmark',
    materialsBn: 'লিনেন-টেক্সচার হার্ডকভার, ১৭০ জিএসএম ম্যাট আর্ট পেপার, ব্রাস বুকমার্ক',
    dimensionsEn: '21 cm × 21 cm square · 24 illustrated pages',
    dimensionsBn: '২১ সেমি × ২১ সেমি · ২৪টি রঙিন অলংকৃত পৃষ্ঠা',
    careEn: 'Store flat away from direct afternoon sunlight to keep watercolor tones vivid.',
    careBn: 'সরাসরি রোদ থেকে দূরে সমতল জায়গায় সংরক্ষণ করুন।',
    availability: 'made-to-order',
    optionsEn: ['Bangla Edition', 'English Edition', 'Bilingual (Bangla + English)'],
    optionsBn: ['বাংলা সংস্করণ', 'ইংরেজি সংস্করণ', 'দ্বিভাষিক (বাংলা + ইংরেজি)'],
    image: KOLPONA_IMAGES.amarGolpo,
    linkedStoryId: 'zayd-little-seed',
  },
  {
    id: 'chhoto-prithibi-diorama',
    department: 'woodcraft',
    collectionName: 'Chhoto Prithibi',
    nameEn: 'Chhoto Prithibi Miniature Courtyard Diorama',
    nameBn: 'ছোট পৃথিবী — হাতে গড়া কাঠের মিনিয়েচার',
    subtitleEn: 'Hand-assembled miniature scene inside a teak shadow frame',
    subtitleBn: 'সেগুন কাঠের ফ্রেমে বাংলার উঠোন ও স্মৃতির ক্ষুদ্র জগৎ',
    descriptionEn:
      'A handcrafted miniature world built around a cherished home, veranda, or memory—featuring carved timber details, tiny terracotta pots, and subtle warm interior lighting.',
    descriptionBn:
      'বাড়ির উঠোন, পুকুরঘাট বা প্রিয় কোনো স্মৃতিকে ঘিরে কাঠ ও মাটির সূক্ষ্ম কারুকাজে তৈরি মিনিয়েচার শ্যাডো বক্স।',
    priceBdt: 3600,
    isStartingPrice: true,
    leadTimeEn: '10–14 working days',
    leadTimeBn: '১০–১৪ কার্যদিবস',
    materialsEn: 'Teak shadow box, hand-carved softwood, terracotta clay accents, acrylic front',
    materialsBn: 'সেগুন কাঠের শ্যাডো বক্স, খোদাইকৃত কাঠ, পোড়ামাটির অনুষঙ্গ, অ্যাক্রিলিক গ্লাস',
    dimensionsEn: '25 cm × 25 cm × 8 cm · Weight 1.3 kg',
    dimensionsBn: '২৫ সেমি × ২৫ সেমি × ৮ সেমি · ওজন ১.৩ কেজি',
    careEn: 'Clean the acrylic front with a microfiber cloth; designed for tabletop or wall mount.',
    careBn: 'নরম মাইক্রোফাইবার কাপড়ে সামনের কাঁচ মুছুন; টেবিল বা দেয়ালে রাখা যায়।',
    availability: 'made-to-order',
    optionsEn: ['Bengali Courtyard Edition', 'Custom Home / Memory Scene', 'With Warm LED Backlight'],
    optionsBn: ['বাংলার উঠোন সংস্করণ', 'কাস্টম বাড়ি বা স্মৃতির দৃশ্য', 'ওয়ার্ম এলইডি লাইটসহ'],
    image: KOLPONA_IMAGES.chhotoPrithibi,
  },
  {
    id: 'signature-gift-hamper',
    department: 'gifts',
    collectionName: 'Kolpona Signature',
    nameEn: 'Story & Craft Heritage Gift Box',
    nameBn: 'গল্প ও কারুশিল্প — সিগনেচার উপহার বক্স',
    subtitleEn: 'Engraved wooden desk caddy, bamboo coasters & illustrated card',
    subtitleBn: 'খোদাইকৃত কাঠের বক্স, বাঁশের কোস্টার ও হাতে আঁকা শুভেচ্ছা কার্ড',
    descriptionEn:
      'Our signature gifting set uniting both arms of Kolpona: a reusable hardwood gift box, four hand-woven bamboo coasters, a carved desk organizer, and a personalized watercolor card.',
    descriptionBn:
      'কল্পনার দুটি ধারার সমন্বয়: কাঠের গিফট বক্স, ৪টি হাতে বোনা বাঁশের কোস্টার, কার্ভ করা ডেস্ক অর্গানাইজার এবং কাস্টম জলরঙের কার্ড।',
    priceBdt: 3200,
    leadTimeEn: '4–6 working days',
    leadTimeBn: '৪–৬ কার্যদিবস',
    materialsEn: 'Teak wood box, woven bamboo coasters, jute twine, handmade cotton greeting card',
    materialsBn: 'সেগুন কাঠের বক্স, বাঁশের কোস্টার, পাটের দড়ি, কটন পেপার শুভেচ্ছা কার্ড',
    dimensionsEn: 'Box 26 cm × 20 cm × 11 cm · Weight 1.4 kg',
    dimensionsBn: 'বক্স ২৬ সেমি × ২০ সেমি × ১১ সেমি · ওজন ১.৪ কেজি',
    careEn: 'Wipe bamboo coasters with a damp cloth and dry upright after use.',
    careBn: 'বাঁশের কোস্টার ভেজা কাপড়ে মুছে শুকিয়ে রাখুন।',
    availability: 'ready-stock',
    optionsEn: ['Eid / Festive Gift Wrap', 'Birthday & Appreciation Set', 'Corporate Branded Tag'],
    optionsBn: ['ঈদ ও উৎসব প্যাকেজিং', 'জন্মদিন ও কৃতজ্ঞতা সেট', 'কর্পোরেট ব্র্যান্ডিং ট্যাগ'],
    image: KOLPONA_IMAGES.customGiftBox,
  },
  {
    id: 'storybook-wooden-toy-set',
    department: 'gifts',
    collectionName: 'Amar Golpo + Woodcraft',
    nameEn: 'Bedtime Storybook & Carved Toy Companion Set',
    nameBn: 'গল্পের বই ও কাঠের খেলনা যুগল সেট',
    subtitleEn: 'Zayd & Maya illustrated edition with hand-carved wooden keepsakes',
    subtitleBn: 'অলংকৃত গল্পের বইয়ের সাথে শিশুর জন্য নিরাপদ কাঠের খেলনা',
    descriptionEn:
      'Pairs a hardcover illustrated story from our studio archive with two child-safe, beeswax-finished wooden story characters and a Bengali/English parent reading guide.',
    descriptionBn:
      'আমাদের স্টুডিওর হার্ডকভার গল্পের বইয়ের সাথে প্রাকৃতিক মোমে ফিনিশ করা শিশু-নিরাপদ দুটি কাঠের চরিত্রের খেলনা।',
    priceBdt: 2650,
    leadTimeEn: '5–7 working days',
    leadTimeBn: '৫–৭ কার্যদিবস',
    materialsEn: 'Hardcover art-paper book, non-toxic beech/gamari wood figures, beeswax seal',
    materialsBn: 'হার্ডকভার বই, গামারি কাঠের খেলনা, প্রাকৃতিক মোম পোলিশ',
    dimensionsEn: 'Book 21 × 21 cm · Figures 9 cm tall',
    dimensionsBn: 'বই ২১ × ২১ সেমি · খেলনা উচ্চতা ৯ সেমি',
    careEn: 'Wipe wooden toys lightly with a dry cloth. Safe for ages 3+.',
    careBn: 'কাঠের খেলনা শুকনো কাপড়ে মুছুন। ৩+ বছর বয়সীদের জন্য নিরাপদ।',
    availability: 'ready-stock',
    optionsEn: ['Zayd’s Little Seed Set', 'Maya’s Painted Sky Set', 'Custom Child Name Dedication'],
    optionsBn: ['জায়েদের ছোট্ট বীজ সেট', 'মায়ার আঁকা আকাশ সেট', 'শিশুর নামসহ উপহার পাতা'],
    image: KOLPONA_IMAGES.pocketGarden,
    linkedStoryId: 'zayd-little-seed',
  },
  {
    id: 'custom-family-portrait-print',
    department: 'stories',
    nameEn: 'Custom Watercolor Family Portrait & Frame',
    nameBn: 'জলরঙে আঁকা পারিবারিক পোর্ট্রেট (ফ্রেমসহ)',
    subtitleEn: 'Hand-illustrated from your family photos with teak frame',
    subtitleBn: 'আপনার ছবি থেকে আঁকা জলরঙের পোর্ট্রেট ও সেগুন কাঠের ফ্রেম',
    descriptionEn:
      'Share 1–2 family photos and favorite details—we illustrate a warm watercolor-and-ink portrait, send a digital preview for approval, and deliver framed on museum cotton paper.',
    descriptionBn:
      'পরিবারের ১-২টি ছবি পাঠালে আমাদের শিল্পীরা জলরং ও কালিতে এঁকে প্রিভিউ দেখাবেন, অনুমোদনের পর সেগুন কাঠের ফ্রেমে ডেলিভারি।',
    priceBdt: 2200,
    isStartingPrice: true,
    leadTimeEn: '5–8 working days',
    leadTimeBn: '৫–৮ কার্যদিবস',
    materialsEn: '300gsm textured cotton paper, archival pigment ink, solid teak frame',
    materialsBn: '৩০০ জিএসএম টেক্সচার্ড কটন পেপার, আর্কাইভাল কালি, সেগুন ফ্রেম',
    dimensionsEn: 'A4 (21 × 30 cm) or A3 (30 × 42 cm)',
    dimensionsBn: 'এ৪ (২১ × ৩০ সেমি) অথবা এ৩ (৩০ × ৪২ সেমি)',
    careEn: 'Hang indoors away from damp walls and harsh direct sun.',
    careBn: 'ঘরের ভেতরে স্যাঁতসেঁতে দেয়াল ও কড়া রোদ থেকে দূরে টাঙান।',
    availability: 'made-to-order',
    optionsEn: ['A4 Framed (2–4 People)', 'A3 Framed (Large Family)', 'Digital + Print Bundle'],
    optionsBn: ['এ৪ ফ্রেমসহ (২–৪ জন)', 'এ৩ ফ্রেমসহ (বড় পরিবার)', 'ডিজিটাল ও প্রিন্ট বান্ডল'],
    image: KOLPONA_IMAGES.courtyardScene,
  },
  {
    id: 'bamboo-coaster-organizer-set',
    department: 'bamboo',
    nameEn: 'Sylheti Cane & Bamboo Coaster + Tray Set',
    nameBn: 'হাতে বোনা বাঁশের কোস্টার ও ট্রে সেট',
    subtitleEn: 'Set of 6 woven coasters with matching bamboo caddy',
    subtitleBn: '৬টি বোনা কোস্টার ও ম্যাচিং বাঁশের হোল্ডার ট্রে',
    descriptionEn:
      'Finely split bamboo woven in a tight herringbone pattern and heat-treated for everyday tea and coffee tables.',
    descriptionBn:
      'প্রতিদিনের চা-কফির টেবিলের জন্য সূক্ষ্ম হেরিংবোন বুননে তৈরি ৬টি বাঁশের কোস্টার ও একটি হোল্ডার।',
    priceBdt: 780,
    leadTimeEn: '2–3 working days',
    leadTimeBn: '২–৩ কার্যদিবস',
    materialsEn: 'Treated Sylheti bamboo & natural cane binding',
    materialsBn: 'সিজনড সিলেটি বাঁশ ও প্রাকৃতিক বেতের বাঁধন',
    dimensionsEn: 'Coaster diameter 10 cm · Set of 6 + holder',
    dimensionsBn: 'কোস্টার ব্যাস ১০ সেমি · ৬ পিস ও হোল্ডার',
    careEn: 'Air dry completely after wiping; do not soak in water.',
    careBn: 'মুছে সম্পূর্ণ শুকিয়ে নিন; পানিতে ভিজিয়ে রাখবেন না।',
    availability: 'ready-stock',
    optionsEn: ['Natural Bamboo', 'Two-Tone Terracotta Trim'],
    optionsBn: ['প্রাকৃতিক বাঁশ রঙ', 'টেরাকোটা বর্ডারসহ'],
    image: KOLPONA_IMAGES.mayaCrayons,
  },
];

export const STUDIO_TEAM = [
  {
    roleEn: 'Creative Direction & Catalogue',
    roleBn: 'ক্রিয়েটিভ ডিরেকশন ও ক্যাটালগ',
    descEn: 'Shapes Kolpona product concepts, seasonal Bengali collections, and material standards.',
    descBn: 'কল্পনার পণ্যের ধারণা, মৌসুমি বাংলা সংগ্রহ এবং মানদণ্ড নির্ধারণ করেন।',
  },
  {
    roleEn: 'Illustrators & Storytellers',
    roleBn: 'শিল্পী ও গল্পকার দল',
    descEn: 'Turns family memories into watercolor characters, custom storybooks, and bilingual narratives.',
    descBn: 'পরিবারের স্মৃতিকে জলরঙের চরিত্র ও বাংলা-ইংরেজি গল্পের বইয়ে রূপ দেন।',
  },
  {
    roleEn: 'Bamboo & Wood Artisans',
    roleBn: 'বাঁশ ও কাঠের কারিগর',
    descEn: 'Hand-weaves Alo lighting, carves Smritir Baksho chests, and builds Chhoto Prithibi worlds.',
    descBn: 'হাতে বোনা বাঁশের আলো, খোদাইকৃত স্মৃতির বাক্স ও ক্ষুদ্র কাঠের জগৎ তৈরি করেন।',
  },
  {
    roleEn: 'Orders, Quotations & Care',
    roleBn: 'অর্ডার, কোটেশন ও কাস্টমার কেয়ার',
    descEn: 'Reviews custom feasibility, shares progress photos, and coordinates Dhaka & nationwide delivery.',
    descBn: 'কাস্টম অর্ডারের সম্ভাব্যতা যাচাই, অগ্রগতির ছবি ও সারা দেশে ডেলিভারি সমন্বয় করেন।',
  },
  {
    roleEn: 'Digital & Technical Studio (Sword Hall)',
    roleBn: 'ডিজিটাল ও কারিগরি সহায়তা (সোর্ড হল)',
    descEn: 'Maintains the online catalogue, interactive audio story reader, and order workflow.',
    descBn: 'অনলাইন ক্যাটালগ, ইন্টারঅ্যাক্টিভ অডিও গল্প পাঠক ও অর্ডার প্ল্যাটফর্ম পরিচালনা করে।',
  },
];

export function formatBdt(amount: number, locale: 'en' | 'bn'): string {
  const formatted = amount.toLocaleString('en-BD');
  if (locale === 'bn') {
    const bnDigits = '০১২৩৪৫৬৭৮৯';
    const converted = formatted.replace(/\d/g, (d) => bnDigits[Number(d)]);
    return `৳${converted}`;
  }
  return `৳${formatted}`;
}
