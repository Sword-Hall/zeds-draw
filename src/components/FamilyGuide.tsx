import { FAMILY_DISCUSSION_PROMPTS, STORY_TAGS } from '@/data/storyData';

export function FamilyGuide() {
  return (
    <section
      id="family-guide"
      aria-labelledby="family-guide-heading"
      className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="border-t border-[#D4C3A3] pt-12 dark:border-[#334137]">
        <div className="mb-10 max-w-2xl">
          <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
            Family Storytime Guide
          </p>
          <h2
            id="family-guide-heading"
            className="font-display mt-1.5 text-2xl font-normal text-[#244B37] sm:text-3xl dark:text-[#F0E5C9]"
          >
            Bedtime Conversations on Sadaqah &amp; Gratitude
          </h2>
          <p className="font-prose mt-3 text-base leading-relaxed text-[#645847] dark:text-[#DED2B8]">
            Join young Zayd in a gentle, heartwarming Islamic story for children
            about sharing, helping a friend in need, and understanding how small
            acts of kindness (sadaqah) grow over time with sincerity and gratitude
            (Alhamdulillah). Ideal for bedtime reading, family storytime, or audio
            narration.
          </p>
        </div>

        {/* 3-Column Editorial Discussion Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {FAMILY_DISCUSSION_PROMPTS.map((prompt) => (
            <article
              key={prompt.number}
              className="paper-card rounded-xl border border-[#D4C3A3] bg-[#F9F7F1] p-6 dark:border-[#334137] dark:bg-[#1E2620]"
            >
              <p className="font-ui text-xs font-semibold tabular-nums text-[#8B6735] dark:text-[#C99F61]">
                {prompt.number}.
              </p>
              <h3 className="font-display mt-2 text-lg font-normal text-[#244B37] dark:text-[#F0E5C9]">
                {prompt.title}
              </h3>
              <p className="font-prose mt-3 text-sm leading-relaxed text-[#645847] dark:text-[#DED2B8]">
                {prompt.question}
              </p>
            </article>
          ))}
        </div>

        {/* Clean Unboxed Metadata Tags */}
        <div className="mt-10 border-t border-[#D4C3A3] pt-6 dark:border-[#334137]">
          <p className="font-ui text-xs leading-relaxed text-[#645847] dark:text-[#DED2B8]">
            <span className="font-semibold text-[#244B37] dark:text-[#F0E5C9]">
              Themes &amp; Topics:
            </span>{' '}
            {STORY_TAGS.map((tag, index) => (
              <span key={tag}>
                {tag}
                {index < STORY_TAGS.length - 1 ? ' · ' : ''}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
