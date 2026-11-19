/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WisdomItem {
  id: string;
  type: 'ayat' | 'hadith';
  category: 'Kindness' | 'Charity (Sadaqah)' | 'Patience (Sabr)' | 'Gratitude (Shukr)' | 'Character & Truth' | 'Knowledge & Wisdom';
  arabic: string;
  transliteration?: string;
  translation: string;
  source: string;
  reflection: string;
}

export const WISDOM_ITEMS: WisdomItem[] = [
  {
    id: 'w-ayat-1',
    type: 'ayat',
    category: 'Kindness',
    arabic: 'هَلْ جَزَاءُ الْإِحْسَانِ إِلَّا الْإِحْسَانُ',
    transliteration: 'Hal jazā’u al-iḥsāni illā al-iḥsān',
    translation: 'Is the reward for good [anything] except good?',
    source: 'Surah Ar-Rahman 55:60',
    reflection: 'When we show kindness and sincere care to others, Allah in His boundless grace rewards us with even greater goodness.',
  },
  {
    id: 'w-ayat-2',
    type: 'ayat',
    category: 'Charity (Sadaqah)',
    arabic: 'مَّن ذَا الَّذِي يُقْرِضُ اللَّهَ قَرْضًا حَسَنًا فَيُضَاعِفَهُ لَهُ وَأَجْرُ كَرِيمٌ',
    transliteration: 'Man dhā alladhī yuqriḍu Allāha qarḍan ḥasanan fayuḍā’ifahu lahu wa-ajrun karīm',
    translation: 'Who is it that would loan Allah a goodly loan so He may multiply it for him many times over? And he will have a noble reward.',
    source: 'Surah Al-Hadid 57:11',
    reflection: 'Every act of sadaqah or generosity is viewed as a loan of love given for the sake of Allah, returned multiplied beyond measure.',
  },
  {
    id: 'w-ayat-3',
    type: 'ayat',
    category: 'Patience (Sabr)',
    arabic: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    transliteration: 'Inna Allāha ma’a aṣ-ṣābirīn',
    translation: 'Indeed, Allah is with the patient.',
    source: 'Surah Al-Baqarah 2:153',
    reflection: 'In moments of trial or when planting seeds of patience, knowing Allah walks beside us brings immense peace.',
  },
  {
    id: 'w-ayat-4',
    type: 'ayat',
    category: 'Gratitude (Shukr)',
    arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    transliteration: 'La-in shakartum la-azīdannakum',
    translation: 'If you are grateful, I will surely increase you [in favor].',
    source: 'Surah Ibrahim 14:7',
    reflection: 'Whispering Alhamdulillah for even the smallest blessings opens our hearts to receive more of Allah’s abundant light.',
  },
  {
    id: 'w-hadith-1',
    type: 'hadith',
    category: 'Kindness',
    arabic: 'رَحْمَةُ النَّاسِ: مَنْ لَا يَرْحَمُ النَّاسَ لَا يَرْحَمُهُ اللَّهُ',
    translation: 'He who does not show mercy to people, Allah will not show mercy to him.',
    source: 'Sahih al-Bukhari 7376 · Sahih Muslim 2319',
    reflection: 'Mercy and gentleness in our daily interactions invite the divine mercy of the Most Merciful into our homes.',
  },
  {
    id: 'w-hadith-2',
    type: 'hadith',
    category: 'Character & Truth',
    arabic: 'أَكْمَلُ الْمُؤْمِنِينَ إِيمَانًا أَحْسَنُهُمْ خُلُقًا',
    translation: 'The most complete of believers in faith are those with the best character.',
    source: 'Jami‘ at-Tirmidhi 1162',
    reflection: 'True faith shines brightest through a gentle smile, honest speech, and a helpful hand to neighbor and family.',
  },
  {
    id: 'w-hadith-3',
    type: 'hadith',
    category: 'Charity (Sadaqah)',
    arabic: 'كُلُّ مَعْرُوفٍ صَدَقَةٌ',
    translation: 'Every act of goodness and kindness is charity.',
    source: 'Sahih al-Bukhari 6021',
    reflection: 'No good deed is ever too small. Removing a twig from a path, greeting with peace, or comforting a friend is all sadaqah.',
  },
  {
    id: 'w-hadith-4',
    type: 'hadith',
    category: 'Knowledge & Wisdom',
    arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    translation: 'Whoever travels a path seeking knowledge, Allah makes easy for him a path to Paradise.',
    source: 'Sahih Muslim 2699',
    reflection: 'Every time we read stories, learn wholesome values, or ponder Quranic wisdom, we walk the path of light.',
  },
  {
    id: 'w-ayat-5',
    type: 'ayat',
    category: 'Kindness',
    arabic: 'وَقُولُوا لِلنَّاسِ حُسْنًا',
    translation: 'And speak to people with good words.',
    source: 'Surah Al-Baqarah 2:83',
    reflection: 'A soft, encouraging word can heal a weary heart and light up a dreary afternoon.',
  },
  {
    id: 'w-hadith-5',
    type: 'hadith',
    category: 'Gratitude (Shukr)',
    arabic: 'لَا يَشْكُرُ اللَّهَ مَنْ لَا يَشْكُرُ النَّاسَ',
    translation: 'He does not thank Allah who does not thank people.',
    source: 'Sunan Abi Dawud 4811',
    reflection: 'Expressing heartfelt appreciation ("JazakAllah Khair") to those who help us is part of thanking Allah.',
  },
];
