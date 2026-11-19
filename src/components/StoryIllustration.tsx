import { useState } from 'react';
import { Sprout } from 'lucide-react';

interface StoryIllustrationProps {
  src: string;
  alt: string;
  caption: string;
  chapterTitle: string;
  chapterNumber: number;
  className?: string;
}

export function StoryIllustration({
  src,
  alt,
  caption,
  chapterTitle,
  chapterNumber,
  className = '',
}: StoryIllustrationProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E2DDD3] bg-[#EFECE6] dark:border-[#2A343D] dark:bg-[#182026]">
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EFECE6] via-[#E5E0D5] to-[#D9E3DC] p-8 text-center dark:from-[#182026] dark:via-[#1D2730] dark:to-[#1B2C26]">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#1B5E43]/25 bg-white/70 text-[#1B5E43] dark:border-[#4CA882]/30 dark:bg-[#11161B]/60 dark:text-[#4CA882]">
              <Sprout className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="font-ui text-xs font-medium tracking-wider text-[#5C635E] uppercase dark:text-[#A7B0B7]">
              Chapter {chapterNumber}
            </p>
            <p className="font-display mt-1 text-xl text-[#1F2421] dark:text-[#F2EFE9]">
              {chapterTitle}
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
