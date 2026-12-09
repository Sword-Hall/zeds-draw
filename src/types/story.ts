export type StoryHue = 'clay' | 'sage' | 'sky' | 'gold' | 'dusk' | 'rose';

export interface StoryPrompt {
  title: string;
  question: string;
}

export interface GlossaryItem {
  term: string;
  arabic?: string;
  pronunciation: string;
  meaning: string;
}

export interface StoryParagraph {
  id: string;
  text: string;
  spokenText?: string;
}

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  title: string;
  timeOfDay: string;
  imageSrc: string;
  imageAlt: string;
  caption: string;
  visualNote?: string;
  paragraphs: StoryParagraph[];
  glossary?: GlossaryItem;
}

export interface StoryRecord {
  id: string;
  title: string;
  subtitle: string;
  authorName: string;
  authorEmail?: string;
  ageRange: string;
  description: string;
  coverImage: string;
  hue?: StoryHue;
  vibe?: string;
  prompts?: StoryPrompt[];
  tags: string[];
  chapters: StoryChapter[];
  createdAt: string;
  isBuiltIn?: boolean;
}

export interface StoryCommentRecord {
  id: number;
  storyId: string;
  displayName: string;
  body: string;
  createdAt: string;
  parentId?: number;
  isMine?: boolean;
}

export interface CommunityWisdomItem {
  id: string;
  type: 'ayat' | 'hadith';
  category:
    | 'Kindness'
    | 'Charity (Sadaqah)'
    | 'Patience (Sabr)'
    | 'Gratitude (Shukr)'
    | 'Character & Truth'
    | 'Knowledge & Wisdom';
  arabic: string;
  translation: string;
  source: string;
  reflection: string;
  showInGarden?: boolean;
  authorName?: string;
  authorEmail?: string;
  createdAt: string;
}

export interface BookOrderImage {
  fileName: string;
  mimeType: string;
  dataUrl: string;
}

export interface BookOrderRecord {
  id: string;
  parentName: string;
  childName: string;
  storyTheme: string;
  specialNotes: string;
  customerEmail: string;
  childImages: BookOrderImage[];
  createdAt: string;
}

export interface AdminStats {
  storageMode: 'neon' | 'local';
  storiesCount: number;
  voicesCount: number;
  commentsCount: number;
  wisdomCount: number;
  ordersCount: number;
  membersCount: number;
  estimatedBytes: number;
  quotaBytes: number;
}

export interface AuthStatusResponse {
  authenticated: boolean;
  email: string | null;
  name: string | null;
  isOwner: boolean;
  isAdmin: boolean;
}

export interface StudioVoicePreset {
  id: string;
  name: string;
  tone: string;
  recommendedFor: string;
  sampleLine: string;
}

export interface StoredVoiceRecord {
  id: string;
  label: string;
  narratorName: string;
  source: 'uploaded' | 'gemini-tts';
  voiceName?: string;
  stylePrompt?: string;
  fileName: string;
  url: string;
  mimeType: string;
  fileSize: number;
  notes?: string;
  createdAt: string;
}

export interface StoryAudioAttachment {
  storyId: string;
  fullStoryVoiceId?: string;
  chapterVoiceIds: Record<string, string>;
}

export type AppLocale = 'en' | 'bn';

export type ProductDepartment = 'stories' | 'bamboo' | 'woodcraft' | 'gifts';

export interface KolponaProduct {
  id: string;
  department: ProductDepartment;
  collectionName?: string;
  nameEn: string;
  nameBn: string;
  subtitleEn: string;
  subtitleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  priceBdt: number;
  isStartingPrice?: boolean;
  leadTimeEn: string;
  leadTimeBn: string;
  materialsEn: string;
  materialsBn: string;
  dimensionsEn: string;
  dimensionsBn: string;
  careEn: string;
  careBn: string;
  availability: 'made-to-order' | 'ready-stock';
  optionsEn: string[];
  optionsBn: string[];
  image: string;
  linkedStoryId?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedOption: string;
  personalizationNote: string;
}

export type AppView =
  | 'home'
  | 'shop'
  | 'custom'
  | 'studio'
  | 'library'
  | 'reader'
  | 'voices'
  | 'share'
  | 'kindness'
  | 'control'
  | 'wisdom';

