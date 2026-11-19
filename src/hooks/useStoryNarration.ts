import { useCallback, useEffect, useRef, useState } from 'react';
import { StoryChapter } from '../types/story';

export type NarrationSpeed = 0.85 | 1 | 1.15;

interface UseStoryNarrationOptions {
  chapters: StoryChapter[];
  activeChapterIndex: number;
  onChapterChange: (nextIndex: number) => void;
}

export function useStoryNarration({
  chapters,
  activeChapterIndex,
  onChapterChange,
}: UseStoryNarrationOptions) {
  const [isSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeParagraphIndex, setActiveParagraphIndex] = useState<number | null>(null);
  const [rate, setRate] = useState<NarrationSpeed>(1);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  const sessionTokenRef = useRef(0);
  const rateRef = useRef(rate);
  const autoAdvanceRef = useRef(autoAdvance);
  const selectedVoiceRef = useRef(selectedVoiceURI);
  const onChapterChangeRef = useRef(onChapterChange);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  useEffect(() => {
    selectedVoiceRef.current = selectedVoiceURI;
  }, [selectedVoiceURI]);

  useEffect(() => {
    onChapterChangeRef.current = onChapterChange;
  }, [onChapterChange]);

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis
        .getVoices()
        .filter((v) => v.lang.toLowerCase().startsWith('en'));
      setVoices(available);
      if (available.length > 0 && !selectedVoiceRef.current) {
        const preferred =
          available.find(
            (v) =>
              /natural|samantha|daniel|google uk english|karen|serena|aria/i.test(
                v.name
              )
          ) ?? available[0];
        setSelectedVoiceURI(preferred.voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    sessionTokenRef.current += 1;
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setActiveParagraphIndex(null);
  }, [isSupported]);

  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakSegment = useCallback(
    (chapterIdx: number, paragraphIdx: number, token: number) => {
      if (!isSupported) return;
      if (token !== sessionTokenRef.current) return;

      const chapter = chapters[chapterIdx];
      if (!chapter) {
        stop();
        return;
      }

      const paragraph = chapter.paragraphs[paragraphIdx];
      if (!paragraph) {
        if (autoAdvanceRef.current && chapterIdx + 1 < chapters.length) {
          const nextChapterIdx = chapterIdx + 1;
          onChapterChangeRef.current(nextChapterIdx);
          speakSegment(nextChapterIdx, 0, token);
        } else {
          stop();
        }
        return;
      }

      setActiveParagraphIndex(paragraphIdx);

      const utterance = new SpeechSynthesisUtterance(
        paragraph.spokenText ?? paragraph.text
      );
      utterance.rate = rateRef.current;
      utterance.pitch = 1;

      const availableVoices = window.speechSynthesis.getVoices();
      const matchedVoice = availableVoices.find(
        (v) => v.voiceURI === selectedVoiceRef.current
      );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        if (token !== sessionTokenRef.current) return;
        speakSegment(chapterIdx, paragraphIdx + 1, token);
      };

      utterance.onerror = () => {
        if (token !== sessionTokenRef.current) return;
        stop();
      };

      window.speechSynthesis.speak(utterance);
    },
    [chapters, isSupported, stop]
  );

  const playFrom = useCallback(
    (chapterIdx: number, paragraphIdx = 0) => {
      if (!isSupported) return;
      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;
      window.speechSynthesis.cancel();
      if (chapterIdx !== activeChapterIndex) {
        onChapterChangeRef.current(chapterIdx);
      }
      setIsPlaying(true);
      setIsPaused(false);
      speakSegment(chapterIdx, paragraphIdx, token);
    },
    [activeChapterIndex, isSupported, speakSegment]
  );

  const togglePlayPause = useCallback(() => {
    if (!isSupported) return;

    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    if (isPlaying && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    playFrom(activeChapterIndex, 0);
  }, [activeChapterIndex, isPaused, isPlaying, isSupported, playFrom]);

  const updateSpeed = useCallback(
    (nextSpeed: NarrationSpeed) => {
      setRate(nextSpeed);
      rateRef.current = nextSpeed;
      if (isPlaying && !isPaused && activeParagraphIndex !== null) {
        playFrom(activeChapterIndex, activeParagraphIndex);
      }
    },
    [activeChapterIndex, activeParagraphIndex, isPaused, isPlaying, playFrom]
  );

  return {
    isSupported,
    isPlaying,
    isPaused,
    activeParagraphIndex,
    rate,
    autoAdvance,
    voices,
    selectedVoiceURI,
    setAutoAdvance,
    setSelectedVoiceURI,
    updateSpeed,
    playFrom,
    togglePlayPause,
    stop,
  };
}
