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
  clay: 'from-[#F7EFE0] via-[#EFE1C6] to-[#E2CBA8] dark:from-[#261F17] dark:via-[#2E251B] dark:to-[#3A2E21]',
  sage: 'from-[#EAF0E6] via-[#DCE7D8] to-[#CADBC5] dark:from-[#17231C] dark:via-[#1B2B22] dark:to-[#21352A]',
  sky: 'from-[#E9EFF0] via-[#DCE6E7] to-[#CAD9DC] dark:from-[#172226] dark:via-[#1C2A2F] dark:to-[#22343A]',
  gold: 'from-[#F7F0DE] via-[#EFE1C0] to-[#E3CFA4] dark:from-[#262015] dark:via-[#2E2618] dark:to-[#392E1C]',
  dusk: 'from-[#EAEBE6] via-[#DFE1DA] to-[#CFD3CA] dark:from-[#1B201E] dark:via-[#212824] dark:to-[#28312B]',
  rose: 'from-[#F5E9E4] via-[#ECDCD4] to-[#E1CAC0] dark:from-[#281C19] dark:via-[#31221E] dark:to-[#3B2823]',
};

const HUE_ACCENT: Record<StoryHue, string> = {
  clay: 'text-[#8B6735] dark:text-[#C99F61]',
  sage: 'text-[#244B37] dark:text-[#879A78]',
  sky: 'text-[#244B37] dark:text-[#879A78]',
  gold: 'text-[#8B6735] dark:text-[#C99F61]',
  dusk: 'text-[#516446] dark:text-[#879A78]',
  rose: 'text-[#8B6735] dark:text-[#C99F61]',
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
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#D4C3A3] bg-[#F1ECE1] dark:border-[#334137] dark:bg-[#161C18]">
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
              <p className="font-display text-2xl leading-snug text-[#244B37] sm:text-3xl dark:text-[#F0E5C9]">
                {chapterTitle}
              </p>
              <p className="font-prose mt-3 max-w-md text-sm leading-relaxed text-[#645847] sm:text-base dark:text-[#DED2B8]">
                {visualNote || alt}
              </p>
            </div>

            <p className="font-ui text-[11px] text-[#736553] dark:text-[#B8AC96]">
              Storyboard Plate
            </p>
          </div>
        )}
      </div>
      <figcaption className="font-prose mt-3 text-xs italic text-[#736553] dark:text-[#B8AC96]">
        {caption}
      </figcaption>
    </figure>
  );
}
