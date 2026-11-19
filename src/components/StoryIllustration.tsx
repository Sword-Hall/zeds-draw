import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { StoryHue } from '@/types/story';

interface StoryIllustrationProps {
  src: string;
  alt: string;
  caption: string;
  chapterTitle: string;
  chapterNumber: number;
  visualNote?: string;
  hue?: StoryHue;
  className?: string;
}

const HUE_BG: Record<StoryHue, string> = {
  clay: 'from-[#F7ECE3] via-[#F2DFD0] to-[#E9CEBA] dark:from-[#261D19] dark:via-[#2E221D] dark:to-[#3A2B23]',
  sage: 'from-[#EAF2EC] via-[#DFECE2] to-[#CEE2D4] dark:from-[#17231D] dark:via-[#1B2B23] dark:to-[#21352B]',
  sky: 'from-[#E9F0F6] via-[#DDE8F3] to-[#CDDCEF] dark:from-[#17212B] dark:via-[#1C2834] dark:to-[#223140]',
  gold: 'from-[#F7F0DE] via-[#F3E7CC] to-[#EAD7B2] dark:from-[#262015] dark:via-[#2E2618] dark:to-[#392E1C]',
  dusk: 'from-[#ECEAF4] via-[#E1DDF0] to-[#D4CEEA] dark:from-[#1D1C2B] dark:via-[#232134] dark:to-[#2B2840]',
  rose: 'from-[#F6E9EB] via-[#F1DCE0] to-[#E8CBD1] dark:from-[#281A1D] dark:via-[#312024] dark:to-[#3B262B]',
};

const HUE_ACCENT: Record<StoryHue, string> = {
  clay: 'text-[#8C4A27] dark:text-[#E5A989]',
  sage: 'text-[#1B5E43] dark:text-[#4CA882]',
  sky: 'text-[#25587B] dark:text-[#86BCE0]',
  gold: 'text-[#855B15] dark:text-[#E5BE75]',
  dusk: 'text-[#4B447A] dark:text-[#B5AFE6]',
  rose: 'text-[#8B3D4E] dark:text-[#E49AA9]',
};

export function StoryIllustration({
  src,
  alt,
  caption,
  chapterTitle,
  chapterNumber,
  visualNote,
  hue = 'sage',
  className = '',
}: StoryIllustrationProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showImage = Boolean(src) && !hasError;

  return (
    <figure className={`flex flex-col ${className}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E2DDD3] bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#182026]">
        {showImage ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col justify-between bg-gradient-to-br p-7 sm:p-9 ${HUE_BG[hue]}`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`font-ui text-xs font-semibold tracking-wider uppercase ${HUE_ACCENT[hue]}`}
              >
                Frame {String(chapterNumber).padStart(2, '0')}
              </span>
              <BookOpen className={`h-4 w-4 ${HUE_ACCENT[hue]}`} aria-hidden="true" />
            </div>

            <div className="my-auto py-4">
              <p className="font-display text-2xl leading-snug text-[#1F2421] sm:text-3xl dark:text-[#F2EFE9]">
                {chapterTitle}
              </p>
              <p className="font-prose mt-3 max-w-md text-sm leading-relaxed text-[#464D49] sm:text-base dark:text-[#D1CBC0]">
                {visualNote || alt}
              </p>
            </div>

            <p className="font-ui text-[11px] text-[#5C635E] dark:text-[#A7B0B7]">
              Storyboard Plate
            </p>
          </div>
        )}
      </div>
      <figcaption className="font-prose mt-3 text-xs italic text-[#5C635E] dark:text-[#A7B0B7]">
        {caption}
      </figcaption>
    </figure>
  );
}
