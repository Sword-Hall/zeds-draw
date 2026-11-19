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
  paragraphs: StoryParagraph[];
  glossary?: GlossaryItem;
}

export interface StoryRecord {
  id: string;
  title: string;
  subtitle: string;
  authorName: string;
  ageRange: string;
  description: string;
  coverImage: string;
  tags: string[];
  chapters: StoryChapter[];
  createdAt: string;
  isBuiltIn?: boolean;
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

export type AppView = 'library' | 'reader' | 'voices' | 'share' | 'kindness';
