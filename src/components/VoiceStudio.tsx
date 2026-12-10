import {
  ChangeEvent,
  DragEvent,
  FormEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileAudio,
  Loader2,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import {
  StoryAudioAttachment,
  StoryRecord,
  StoredVoiceRecord,
} from '@/types/story';
import { AudioTrackPlayer } from '@/components/AudioTrackPlayer';
import { uploadVoiceFile } from '@/utils/voiceUpload';
import { getAuthHeaders } from '@/utils/firebase';

interface VoiceStudioProps {
  stories: StoryRecord[];
  initialStoryId?: string;
  savedVoices: StoredVoiceRecord[];
  attachments: Record<string, StoryAudioAttachment>;
  onRefreshData: () => Promise<void>;
  onOpenStory: (storyId: string) => void;
  onBackToLibrary: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function VoiceStudio({
  stories,
  initialStoryId,
  savedVoices,
  attachments,
  onRefreshData,
  onOpenStory,
  onBackToLibrary,
}: VoiceStudioProps) {
  const defaultStory =
    stories.find((s) => s.id === initialStoryId) ?? stories[0];

  // Top upload form state
  const [uploadStoryId, setUploadStoryId] = useState<string>(
    defaultStory?.id ?? ''
  );
  const [uploadChapterId, setUploadChapterId] = useState<string>('full');
  const [uploadLabel, setUploadLabel] = useState('');
  const [uploadNarrator, setUploadNarrator] = useState('AI Studio Voice');
  const [uploadNotes, setUploadNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [slotUploadingKey, setSlotUploadingKey] = useState<string | null>(null);
  const [copiedScriptKey, setCopiedScriptKey] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{
    targetKey: string;
    fileName: string;
    percent: number;
    phase: string;
  } | null>(null);
  const [toast, setToast] = useState<{
    id: number;
    title: string;
    message: string;
    storyId: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Vault reassign state
  const [assignTarget, setAssignTarget] = useState<
    Record<string, { storyId: string; chapterId: string }>
  >({});
  const [coverageFilter, setCoverageFilter] = useState<'all' | 'vacant' | 'voiced'>('all');
  const slotsSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initialStoryId) {
      setUploadStoryId(initialStoryId);
      setUploadChapterId('full');
    }
  }, [initialStoryId]);

  const activeStory =
    stories.find((s) => s.id === uploadStoryId) ?? stories[0];
  const activeAttachment = activeStory ? attachments[activeStory.id] : undefined;

  const storyCoverage = stories.map((story) => {
    const att = attachments[story.id];
    const hasFull = Boolean(
      att?.fullStoryVoiceId &&
        savedVoices.some((v) => v.id === att.fullStoryVoiceId)
    );
    const voicedChapterCount = story.chapters.filter((ch) => {
      const vId = att?.chapterVoiceIds?.[ch.id];
      return Boolean(vId && savedVoices.some((v) => v.id === vId));
    }).length;
    const vacantChapterCount = hasFull
      ? 0
      : Math.max(0, story.chapters.length - voicedChapterCount);
    const isVacant = !hasFull && voicedChapterCount === 0;
    const isPartial = !hasFull && voicedChapterCount > 0 && vacantChapterCount > 0;
    return {
      story,
      hasFull,
      voicedChapterCount,
      vacantChapterCount,
      isVacant,
      isPartial,
      needsAudio: !hasFull && vacantChapterCount > 0,
    };
  });

  const sortedCoverage = [...storyCoverage].sort((a, b) => {
    const rank = (x: typeof a) => (x.isVacant ? 0 : x.isPartial ? 1 : 2);
    return rank(a) - rank(b);
  });

  const vacantCount = storyCoverage.filter((item) => item.needsAudio).length;
  const voicedCount = storyCoverage.filter((item) => !item.needsAudio).length;
  const displayedCoverage = sortedCoverage.filter((item) => {
    if (coverageFilter === 'vacant') return item.needsAudio;
    if (coverageFilter === 'voiced') return !item.needsAudio;
    return true;
  });

  const uploadAudioFileToSlot = async ({
    file,
    storyId,
    chapterId,
    label,
    narratorName,
    notes,
    targetKey,
  }: {
    file: File;
    storyId: string;
    chapterId?: string;
    label?: string;
    narratorName?: string;
    notes?: string;
    targetKey: string;
  }) => {
    setUploadProgress({
      targetKey,
      fileName: file.name,
      percent: 4,
      phase: 'Reading audio file...',
    });

    const voice = await uploadVoiceFile({
      file,
      storyId,
      chapterId,
      label,
      narratorName,
      notes,
      onProgress: (percent, phase) => {
        setUploadProgress({
          targetKey,
          fileName: file.name,
          percent,
          phase,
        });
      },
    });

    setUploadProgress({
      targetKey,
      fileName: file.name,
      percent: 96,
      phase: 'Attaching voice track...',
    });

    await onRefreshData();

    setUploadProgress({
      targetKey,
      fileName: file.name,
      percent: 100,
      phase: 'Stored successfully',
    });

    return voice;
  };

  const handleFilePick = (file: File | undefined) => {
    if (!file) return;
    setSelectedFile(file);
    setUploadStatus(null);
    if (!uploadLabel) {
      setUploadLabel(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFilePick(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFilePick(e.dataTransfer.files?.[0]);
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadStatus({
        type: 'error',
        message: 'Please select an audio file (.mp3, .wav, .m4a, .ogg) first.',
      });
      return;
    }

    setIsUploading(true);
    setUploadStatus(null);

    try {
      const selectedFileName = selectedFile.name;
      const targetChapter = activeStory?.chapters.find(
        (c) => c.id === uploadChapterId
      );
      const scopeDescription = targetChapter
        ? `Chapter ${targetChapter.chapterNumber}: ${targetChapter.title}`
        : 'Full Story';

      const voice = await uploadAudioFileToSlot({
        file: selectedFile,
        storyId: uploadStoryId,
        chapterId: uploadChapterId,
        label: uploadLabel,
        narratorName: uploadNarrator,
        notes: uploadNotes,
        targetKey: 'form',
      });

      setSelectedFile(null);
      setUploadLabel('');
      setUploadNotes('');
      if (fileInputRef.current) fileInputRef.current.value = '';

      setUploadStatus({
        type: 'success',
        message: `Uploaded “${voice.label}” and stored it to ${
          activeStory?.title ?? 'your story'
        } (${scopeDescription}).`,
      });
      setToast({
        id: Date.now(),
        title: 'Voice stored to story',
        message: `“${selectedFileName}” is ready on ${
          activeStory?.title ?? 'your story'
        } (${scopeDescription}).`,
        storyId: uploadStoryId,
      });
    } catch (err) {
      setUploadStatus({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to upload voice file.',
      });
    } finally {
      setIsUploading(false);
      window.setTimeout(() => {
        setUploadProgress((prev) =>
          prev?.targetKey === 'form' ? null : prev
        );
      }, 600);
    }
  };

  const handleDirectSlotUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    story: StoryRecord,
    chapterId: string,
    slotLabel: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const slotKey = `${story.id}:${chapterId}`;
    setSlotUploadingKey(slotKey);
    setUploadStatus(null);

    try {
      const voice = await uploadAudioFileToSlot({
        file,
        storyId: story.id,
        chapterId,
        label: `${story.title} — ${slotLabel}`,
        narratorName: 'AI Studio Voice',
        targetKey: slotKey,
      });

      setUploadStatus({
        type: 'success',
        message: `Attached “${file.name}” (${voice.label}) to ${slotLabel}.`,
      });
      setToast({
        id: Date.now(),
        title: 'Voice stored to story',
        message: `“${file.name}” is now attached to ${story.title} (${slotLabel}).`,
        storyId: story.id,
      });
    } catch (err) {
      setUploadStatus({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to upload audio file.',
      });
    } finally {
      setSlotUploadingKey(null);
      window.setTimeout(() => {
        setUploadProgress((prev) =>
          prev?.targetKey === slotKey ? null : prev
        );
      }, 600);
    }
  };

  const handleDetachSlot = async (storyId: string, chapterId?: string) => {
    const authHeaders = await getAuthHeaders();
    await fetch('/api/attachments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({
        storyId,
        chapterId: chapterId && chapterId !== 'full' ? chapterId : undefined,
        voiceId: null,
      }),
    });
    await onRefreshData();
  };

  const handleCopyTextForAIStudio = async (
    key: string,
    textToCopy: string
  ) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedScriptKey(key);
      window.setTimeout(() => setCopiedScriptKey(null), 2000);
    } catch {
      setCopiedScriptKey(key);
      window.setTimeout(() => setCopiedScriptKey(null), 2000);
    }
  };

  const handleAssignExistingVoice = async (voiceId: string) => {
    const target = assignTarget[voiceId] ?? {
      storyId: stories[0]?.id ?? '',
      chapterId: 'full',
    };
    if (!target.storyId) return;

    const authHeaders = await getAuthHeaders();
    await fetch('/api/attachments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({
        storyId: target.storyId,
        chapterId: target.chapterId === 'full' ? undefined : target.chapterId,
        voiceId,
      }),
    });
    await onRefreshData();
  };

  const handleDeleteVoice = async (voiceId: string) => {
    const authHeaders = await getAuthHeaders();
    await fetch(`/api/voices/${voiceId}`, {
      method: 'DELETE',
      headers: { ...authHeaders },
    });
    await onRefreshData();
  };

  const describeVoiceUsage = (voiceId: string): string | null => {
    const uses: string[] = [];
    for (const story of stories) {
      const att = attachments[story.id];
      if (!att) continue;
      if (att.fullStoryVoiceId === voiceId) {
        uses.push(`${story.title} (Full Story)`);
      }
      for (const ch of story.chapters) {
        if (att.chapterVoiceIds?.[ch.id] === voiceId) {
          uses.push(`${story.title} · Ch. ${ch.chapterNumber}`);
        }
      }
    }
    return uses.length > 0 ? uses.join(', ') : null;
  };

  const fullVoice = savedVoices.find(
    (v) => v.id === activeAttachment?.fullStoryVoiceId
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#D4C3A3] pb-6 dark:border-[#334137]">
        <div>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="font-ui mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Story Library</span>
          </button>
          <h1 className="font-display text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9]">
            Voice Studio &amp; Custom Audio Upload
          </h1>
          <p className="font-prose mt-2 max-w-2xl text-sm leading-relaxed text-[#645847] sm:text-base dark:text-[#B8AC96]">
            Upload your custom `.mp3` or `.wav` voice files from Google AI
            Studio to replace the default narration for any story or chapter.
          </p>
        </div>

        {activeStory && (
          <button
            type="button"
            onClick={() => onOpenStory(activeStory.id)}
            className="btn-organic inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-4 py-2 text-xs font-medium text-[#3B3328] whitespace-nowrap shrink-0 hover:bg-[#E6D7B6] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9] dark:hover:bg-[#252E27]"
          >
            <Volume2
              className="h-3.5 w-3.5 text-[#244B37] dark:text-[#879A78]"
              aria-hidden="true"
            />
            <span>Open {activeStory.title}</span>
          </button>
        )}
      </div>

      {/* Section 1: Story Audio Coverage & Direct Upload for Vacant Stories */}
      <section
        aria-labelledby="story-coverage-heading"
        className="mb-10 rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#D4C3A3] pb-5 dark:border-[#334137]">
          <div>
            <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
              01. Story Audio Coverage
            </p>
            <h2
              id="story-coverage-heading"
              className="font-display mt-1 text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9]"
            >
              Stories Without Audio &amp; Vacant Slots
            </h2>
            <p className="font-prose mt-1.5 text-sm text-[#645847] dark:text-[#B8AC96]">
              Upload narration directly for any vacant story below, or open its chapter slots to record page by page.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter story audio coverage"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#D4C3A3] bg-[#E6D7B6] p-1 dark:border-[#334137] dark:bg-[#161C18]"
          >
            {(
              [
                { id: 'all', label: `All (${stories.length})` },
                { id: 'vacant', label: `Needs Audio (${vacantCount})` },
                { id: 'voiced', label: `Complete (${voicedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={coverageFilter === tab.id}
                onClick={() => setCoverageFilter(tab.id)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  coverageFilter === tab.id
                    ? 'bg-[#FBF6EA] text-[#244B37] shadow-xs dark:bg-[#1E2620] dark:text-[#F0E5C9]'
                    : 'text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {displayedCoverage.length === 0 ? (
          <p className="font-prose rounded-xl border border-dashed border-[#D4C3A3] px-6 py-8 text-center text-sm text-[#645847] dark:border-[#334137] dark:text-[#B8AC96]">
            {coverageFilter === 'vacant'
              ? 'Every story already has voice narration attached.'
              : 'No stories in this filter yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {displayedCoverage.map(
              ({
                story,
                hasFull,
                voicedChapterCount,
                vacantChapterCount,
                isVacant,
                isPartial,
              }) => {
                const slotKey = `${story.id}:full`;
                const isSlotUploading = slotUploadingKey === slotKey;

                return (
                  <div
                    key={story.id}
                    className={`flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors ${
                      isVacant || isPartial
                        ? 'border-[#D4C3A3] bg-[#FBF6EA] dark:border-[#334137] dark:bg-[#161C18]'
                        : 'border-[#D4C3A3]/80 bg-[#FBF6EA]/75 dark:border-[#334137] dark:bg-[#161C18]/70'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      {story.coverImage ? (
                        <img
                          src={story.coverImage}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-14 w-18 shrink-0 rounded-lg border border-[#D4C3A3] object-cover dark:border-[#334137]"
                        />
                      ) : (
                        <div className="flex h-14 w-18 shrink-0 items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#E6D7B6] text-[#244B37] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#879A78]">
                          <FileAudio className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="font-display truncate text-base font-normal text-[#244B37] dark:text-[#F0E5C9]">
                          {story.title}
                        </h3>
                        <p className="font-ui mt-1 text-xs text-[#645847] dark:text-[#B8AC96]">
                          {hasFull ? (
                            <span className="font-medium text-[#244B37] dark:text-[#879A78]">
                              Full story voice attached · {story.chapters.length} chapters
                            </span>
                          ) : isPartial ? (
                            <span>
                              {voicedChapterCount}/{story.chapters.length} chapters voiced ·{' '}
                              <span className="font-medium text-[#8B6735] dark:text-[#C99F61]">
                                {vacantChapterCount} vacant
                              </span>
                            </span>
                          ) : (
                            <span className="font-medium text-[#8B6735] dark:text-[#C99F61]">
                              Vacant · No audio uploaded ({story.chapters.length} chapters)
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {uploadProgress && uploadProgress.targetKey === slotKey && (
                      <div aria-live="polite">
                        <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-ui truncate font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                            {uploadProgress.phase}
                          </span>
                          <span className="font-ui font-semibold tabular-nums text-[#244B37] dark:text-[#879A78]">
                            {uploadProgress.percent}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-md bg-[#D4C3A3] dark:bg-[#334137]">
                          <div
                            className="h-full origin-left bg-[#244B37] transition-transform duration-150 ease-out dark:bg-[#879A78]"
                            style={{
                              transform: `scaleX(${uploadProgress.percent / 100})`,
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D4C3A3]/70 pt-3 dark:border-[#334137]/80">
                      <button
                        type="button"
                        onClick={() => {
                          setUploadStoryId(story.id);
                          setUploadChapterId('full');
                          slotsSectionRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                        }}
                        className="btn-organic font-ui inline-flex min-h-[34px] items-center rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-3 py-1.5 text-xs font-medium text-[#3B3328] transition-colors hover:bg-[#E6D7B6] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9] dark:hover:bg-[#252E27]"
                      >
                        {vacantChapterCount > 0 && !hasFull
                          ? `Chapter Slots (${vacantChapterCount} Vacant)`
                          : 'Manage Chapters'}
                      </button>

                      {isVacant || isPartial ? (
                        <label className="btn-organic inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#244B37] px-3.5 py-1.5 text-xs font-medium text-[#FBF6EA] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]">
                          {isSlotUploading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{isSlotUploading ? 'Uploading...' : 'Upload Audio'}</span>
                          <input
                            type="file"
                            accept="audio/*,.wav,.mp3,.m4a,.ogg,.aac,.webm"
                            onChange={(e) =>
                              handleDirectSlotUpload(e, story, 'full', 'Full Story')
                            }
                            className="sr-only"
                          />
                        </label>
                      ) : (
                        <label className="btn-organic inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-3 py-1.5 text-xs font-medium text-[#645847] whitespace-nowrap transition-colors hover:text-[#244B37] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96]">
                          {isSlotUploading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>Replace Audio</span>
                          <input
                            type="file"
                            accept="audio/*,.wav,.mp3,.m4a,.ogg,.aac,.webm"
                            onChange={(e) =>
                              handleDirectSlotUpload(e, story, 'full', 'Full Story')
                            }
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </section>

      {/* Section 2: File Upload Trigger for Specific Story */}
      <section
        aria-labelledby="upload-voice-heading"
        className="mb-10 rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]"
      >
        <div className="mb-6">
          <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
            02. Upload Custom Voice File
          </p>
          <h2
            id="upload-voice-heading"
            className="font-display mt-1 text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9]"
          >
            Upload Custom Narration (.mp3, .wav, .m4a)
          </h2>
          <p className="font-prose mt-1.5 text-sm text-[#645847] dark:text-[#B8AC96]">
            Select a story and chapter (or full story), then upload your audio
            file to replace the narration immediately.
          </p>
        </div>

        <form
          onSubmit={handleUploadSubmit}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`flex h-full min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-[#244B37] bg-[#244B37]/8 dark:border-[#879A78] dark:bg-[#879A78]/12'
                  : 'border-[#D4C3A3] bg-[#FBF6EA] hover:border-[#244B37]/70 dark:border-[#334137] dark:bg-[#161C18] dark:hover:border-[#879A78]/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.wav,.mp3,.m4a,.ogg,.aac,.webm"
                onChange={handleFileInputChange}
                className="sr-only"
              />
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4C3A3] bg-[#F7EFE0] text-[#244B37] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#879A78]">
                {selectedFile ? (
                  <FileAudio className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Upload className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              {selectedFile ? (
                <>
                  <p className="font-ui max-w-full truncate text-sm font-medium text-[#244B37] dark:text-[#F0E5C9]">
                    {selectedFile.name}
                  </p>
                  <p className="font-ui mt-1 text-xs tabular-nums text-[#645847] dark:text-[#B8AC96]">
                    {formatBytes(selectedFile.size)} · Click to choose another
                  </p>
                </>
              ) : (
                <>
                  <p className="font-ui text-sm font-medium text-[#244B37] dark:text-[#F0E5C9]">
                    Drop your AI Studio audio file here
                  </p>
                  <p className="font-ui mt-1 text-xs text-[#645847] dark:text-[#B8AC96]">
                    or click to browse (.mp3, .wav, .m4a, .ogg)
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div>
              <label
                htmlFor="upload-story"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Story
              </label>
              <select
                id="upload-story"
                value={uploadStoryId}
                onChange={(e) => {
                  setUploadStoryId(e.target.value);
                  setUploadChapterId('full');
                }}
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3 py-2 text-sm text-[#3B3328] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              >
                {stories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="upload-chapter"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Narration Slot
              </label>
              <select
                id="upload-chapter"
                value={uploadChapterId}
                onChange={(e) => setUploadChapterId(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3 py-2 text-sm text-[#3B3328] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              >
                <option value="full">Full Story Narration</option>
                {activeStory?.chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    Chapter 0{ch.chapterNumber}: {ch.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="upload-label"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Voice Track Title
              </label>
              <input
                id="upload-label"
                type="text"
                value={uploadLabel}
                onChange={(e) => setUploadLabel(e.target.value)}
                placeholder="e.g., Zayd — Warm Bedtime Narration"
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              />
            </div>

            <div>
              <label
                htmlFor="upload-narrator"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Voice / Narrator Name
              </label>
              <input
                id="upload-narrator"
                type="text"
                value={uploadNarrator}
                onChange={(e) => setUploadNarrator(e.target.value)}
                placeholder="e.g., AI Studio Sulafat / Kore"
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="upload-notes"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Notes (optional)
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="upload-notes"
                  type="text"
                  value={uploadNotes}
                  onChange={(e) => setUploadNotes(e.target.value)}
                  placeholder="Voice settings or tone notes..."
                  className="min-h-[42px] flex-1 rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                />
                <button
                  type="submit"
                  disabled={isUploading}
                  className="btn-organic inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#244B37] px-5 py-2 text-sm font-medium text-[#FBF6EA] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B3A2A] disabled:opacity-50 dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]"
                >
                  {isUploading ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {isUploading
                      ? 'Uploading...'
                      : 'Upload & Replace Narration'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </form>

        {uploadProgress && uploadProgress.targetKey === 'form' && (
          <div
            className="mt-5 rounded-xl border border-[#D4C3A3] bg-[#FBF6EA] p-4 dark:border-[#334137] dark:bg-[#161C18]"
            aria-live="polite"
          >
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="font-ui truncate font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                {uploadProgress.phase} ({uploadProgress.fileName})
              </span>
              <span className="font-ui font-semibold tabular-nums text-[#244B37] dark:text-[#879A78]">
                {uploadProgress.percent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Audio file upload progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={uploadProgress.percent}
              className="h-2 w-full overflow-hidden rounded-md bg-[#D4C3A3] dark:bg-[#334137]"
            >
              <div
                className="h-full origin-left bg-[#244B37] transition-transform duration-150 ease-out dark:bg-[#879A78]"
                style={{
                  transform: `scaleX(${uploadProgress.percent / 100})`,
                }}
              />
            </div>
          </div>
        )}

        {uploadStatus && (
          <p
            role="status"
            className={`font-ui mt-4 rounded-lg border px-4 py-3 text-xs font-medium ${
              uploadStatus.type === 'success'
                ? 'border-[#244B37]/30 bg-[#244B37]/8 text-[#244B37] dark:border-[#879A78]/40 dark:bg-[#879A78]/12 dark:text-[#879A78]'
                : 'border-[#9B442E]/30 bg-[#9B442E]/10 text-[#9B442E] dark:border-[#F3B59B]/40 dark:bg-[#9B442E]/20 dark:text-[#F3B59B]'
            }`}
          >
            {uploadStatus.message}
          </p>
        )}
      </section>

      {/* Section 3: Per-Story & Per-Chapter Voice Slots */}
      {activeStory && (
        <section
          ref={slotsSectionRef}
          aria-labelledby="story-slots-heading"
          className="mb-10 rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#D4C3A3] pb-5 dark:border-[#334137]">
            <div>
              <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
                03. Per-Story Audio Slots
              </p>
              <h2
                id="story-slots-heading"
                className="font-display mt-1 text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9]"
              >
                Manage Voices for “{activeStory.title}”
              </h2>
              <p className="font-prose mt-1.5 text-sm text-[#645847] dark:text-[#B8AC96]">
                Upload one full-story audio file or attach separate voice files
                per chapter. Copy any chapter’s text in one click for AI Studio.
              </p>
            </div>

            <div className="w-full sm:w-64">
              <label
                htmlFor="slot-story-switcher"
                className="font-ui mb-1 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Switch Story
              </label>
              <select
                id="slot-story-switcher"
                value={activeStory.id}
                onChange={(e) => {
                  setUploadStoryId(e.target.value);
                  setUploadChapterId('full');
                }}
                className="min-h-[40px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3 py-1.5 text-sm text-[#3B3328] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              >
                {stories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Full Story Slot */}
          <div className="mb-5 rounded-xl border border-[#D4C3A3] bg-[#FBF6EA] p-4 sm:p-5 dark:border-[#334137] dark:bg-[#161C18]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-ui text-xs font-semibold tracking-wide text-[#8B6735] uppercase dark:text-[#C99F61]">
                  Full Story Track
                </p>
                <p className="font-display mt-0.5 text-lg text-[#244B37] dark:text-[#F0E5C9]">
                  Complete Narration ({activeStory.chapters.length} Chapters)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyTextForAIStudio(
                      `${activeStory.id}:full`,
                      activeStory.chapters
                        .map((c) =>
                          c.paragraphs.map((p) => p.spokenText ?? p.text).join('\n\n')
                        )
                        .join('\n\n')
                    )
                  }
                  className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-3 py-1.5 text-xs font-medium text-[#3B3328] whitespace-nowrap hover:bg-[#E6D7B6] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
                >
                  {copiedScriptKey === `${activeStory.id}:full` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#244B37] dark:text-[#879A78]" aria-hidden="true" />
                      <span>Script Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Full Script</span>
                    </>
                  )}
                </button>

                <label className="btn-organic inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#244B37] px-3.5 py-1.5 text-xs font-medium text-[#FBF6EA] whitespace-nowrap transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]">
                  {slotUploadingKey === `${activeStory.id}:full` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{fullVoice ? 'Replace Audio' : 'Upload Audio'}</span>
                  <input
                    type="file"
                    accept="audio/*,.wav,.mp3,.m4a,.ogg,.aac,.webm"
                    onChange={(e) =>
                      handleDirectSlotUpload(
                        e,
                        activeStory,
                        'full',
                        'Full Story'
                      )
                    }
                    className="sr-only"
                  />
                </label>

                {fullVoice && (
                  <button
                    type="button"
                    onClick={() => handleDetachSlot(activeStory.id, 'full')}
                    aria-label="Detach full story audio"
                    className="btn-organic inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-3 py-1.5 text-xs font-medium text-[#645847] hover:text-[#9B442E] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96] dark:hover:text-[#F3B59B]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {uploadProgress &&
              uploadProgress.targetKey === `${activeStory.id}:full` && (
                <div className="mt-4" aria-live="polite">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-ui truncate font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                      {uploadProgress.phase} ({uploadProgress.fileName})
                    </span>
                    <span className="font-ui font-semibold tabular-nums text-[#244B37] dark:text-[#879A78]">
                      {uploadProgress.percent}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Full story audio upload progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={uploadProgress.percent}
                    className="h-1.5 w-full overflow-hidden rounded-md bg-[#D4C3A3] dark:bg-[#334137]"
                  >
                    <div
                      className="h-full origin-left bg-[#244B37] transition-transform duration-150 ease-out dark:bg-[#879A78]"
                      style={{
                        transform: `scaleX(${uploadProgress.percent / 100})`,
                      }}
                    />
                  </div>
                </div>
              )}

            {fullVoice && (
              <div className="mt-4">
                <AudioTrackPlayer
                  voice={fullVoice}
                  scopeLabel="Full Story"
                  compact
                />
              </div>
            )}
          </div>

          {/* Per-Chapter Slots */}
          <div className="space-y-3">
            {activeStory.chapters.map((chapter) => {
              const chVoiceId = activeAttachment?.chapterVoiceIds?.[chapter.id];
              const chVoice = savedVoices.find((v) => v.id === chVoiceId);
              const slotKey = `${activeStory.id}:${chapter.id}`;
              const chapterScript = chapter.paragraphs
                .map((p) => p.spokenText ?? p.text)
                .join('\n\n');

              return (
                <div
                  key={chapter.id}
                  className="rounded-xl border border-[#D4C3A3] bg-[#FBF6EA] p-4 dark:border-[#334137] dark:bg-[#161C18]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-ui text-xs text-[#645847] dark:text-[#B8AC96]">
                        Chapter 0{chapter.chapterNumber} · {chapter.timeOfDay}
                        <span className="mx-1.5 text-[#B18A52]" aria-hidden="true">·</span>
                        {chVoice ? (
                          <span className="font-medium text-[#244B37] dark:text-[#879A78]">
                            Voice attached
                          </span>
                        ) : fullVoice ? (
                          <span>Covered by Full Story track</span>
                        ) : (
                          <span className="font-medium text-[#8B6735] dark:text-[#C99F61]">
                            Vacant slot
                          </span>
                        )}
                      </p>
                      <h3 className="font-display text-base font-normal text-[#244B37] dark:text-[#F0E5C9]">
                        {chapter.title}
                      </h3>
                      <p className="font-prose mt-1 line-clamp-1 text-xs text-[#645847] dark:text-[#B8AC96]">
                        {chapter.paragraphs[0]?.text}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyTextForAIStudio(slotKey, chapterScript)
                        }
                        className="btn-organic inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-3 py-1.5 text-xs font-medium text-[#3B3328] whitespace-nowrap hover:bg-[#E6D7B6] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
                      >
                        {copiedScriptKey === slotKey ? (
                          <>
                            <Check className="h-3 w-3 text-[#244B37] dark:text-[#879A78]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy Text</span>
                          </>
                        )}
                      </button>

                      <label
                        className={`btn-organic inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          chVoice
                            ? 'border border-[#244B37] bg-[#F7EFE0] text-[#244B37] hover:bg-[#244B37]/8 dark:border-[#879A78] dark:bg-[#1E2620] dark:text-[#879A78]'
                            : 'bg-[#244B37] text-[#FBF6EA] hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]'
                        }`}
                      >
                        {slotUploadingKey === slotKey ? (
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        ) : (
                          <Upload className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>
                          {chVoice ? 'Replace File' : 'Upload Voice'}
                        </span>
                        <input
                          type="file"
                          accept="audio/*,.wav,.mp3,.m4a,.ogg,.aac,.webm"
                          onChange={(e) =>
                            handleDirectSlotUpload(
                              e,
                              activeStory,
                              chapter.id,
                              `Ch. ${chapter.chapterNumber}: ${chapter.title}`
                            )
                          }
                          className="sr-only"
                        />
                      </label>

                      {chVoice && (
                        <button
                          type="button"
                          onClick={() =>
                            handleDetachSlot(activeStory.id, chapter.id)
                          }
                          aria-label={`Detach audio for Chapter ${chapter.chapterNumber}`}
                          className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-2.5 text-[#645847] hover:text-[#9B442E] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96] dark:hover:text-[#F3B59B]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {uploadProgress && uploadProgress.targetKey === slotKey && (
                    <div className="mt-3" aria-live="polite">
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                        <span className="font-ui truncate font-medium text-[#3B3328] dark:text-[#F0E5C9]">
                          {uploadProgress.phase} ({uploadProgress.fileName})
                        </span>
                        <span className="font-ui font-semibold tabular-nums text-[#244B37] dark:text-[#879A78]">
                          {uploadProgress.percent}%
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={`Chapter ${chapter.chapterNumber} audio upload progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={uploadProgress.percent}
                        className="h-1.5 w-full overflow-hidden rounded-md bg-[#D4C3A3] dark:bg-[#334137]"
                      >
                        <div
                          className="h-full origin-left bg-[#244B37] transition-transform duration-150 ease-out dark:bg-[#879A78]"
                          style={{
                            transform: `scaleX(${
                              uploadProgress.percent / 100
                            })`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {chVoice && (
                    <div className="mt-3">
                      <AudioTrackPlayer
                        voice={chVoice}
                        scopeLabel={`Chapter 0${chapter.chapterNumber}`}
                        compact
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 4: Saved Voice Library */}
      <section
        aria-labelledby="voice-vault-heading"
        className="rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]"
      >
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[#D4C3A3] pb-4 dark:border-[#334137]">
          <div>
            <p className="font-ui text-xs font-semibold tracking-wider text-[#8B6735] uppercase dark:text-[#C99F61]">
              04. Uploaded Audio Library
            </p>
            <h2
              id="voice-vault-heading"
              className="font-display mt-1 text-2xl font-normal text-[#244B37] dark:text-[#F0E5C9]"
            >
              All Uploaded Voice Files
            </h2>
          </div>
          <span className="font-ui text-xs tabular-nums text-[#645847] dark:text-[#B8AC96]">
            {savedVoices.length} {savedVoices.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        {savedVoices.length === 0 ? (
          <p className="font-prose rounded-xl border border-dashed border-[#D4C3A3] px-6 py-10 text-center text-sm text-[#645847] dark:border-[#334137] dark:text-[#B8AC96]">
            No audio files uploaded yet. Use the uploader above or any chapter
            slot to attach your voice file from AI Studio.
          </p>
        ) : (
          <div className="space-y-5">
            {savedVoices.map((voice) => {
              const currentTarget = assignTarget[voice.id] ?? {
                storyId: stories[0]?.id ?? '',
                chapterId: 'full',
              };
              const targetStory =
                stories.find((s) => s.id === currentTarget.storyId) ??
                stories[0];
              const usedIn = describeVoiceUsage(voice.id);

              return (
                <div
                  key={voice.id}
                  className="rounded-xl border border-[#D4C3A3] bg-[#FBF6EA] p-4 sm:p-5 dark:border-[#334137] dark:bg-[#161C18]"
                >
                  <AudioTrackPlayer voice={voice} />

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4C3A3] pt-3.5 dark:border-[#334137]">
                    <div className="font-ui text-xs text-[#645847] dark:text-[#B8AC96]">
                      <span>{formatBytes(voice.fileSize)}</span>
                      <span className="mx-2 text-[#B18A52]" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {usedIn ? (
                          <span className="font-medium text-[#244B37] dark:text-[#879A78]">
                            Attached to: {usedIn}
                          </span>
                        ) : (
                          'Not yet attached to a story'
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Select story for ${voice.label}`}
                        value={currentTarget.storyId}
                        onChange={(e) =>
                          setAssignTarget((prev) => ({
                            ...prev,
                            [voice.id]: {
                              storyId: e.target.value,
                              chapterId: 'full',
                            },
                          }))
                        }
                        className="min-h-[36px] rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-2.5 py-1 text-xs text-[#3B3328] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
                      >
                        {stories.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label={`Select chapter for ${voice.label}`}
                        value={currentTarget.chapterId}
                        onChange={(e) =>
                          setAssignTarget((prev) => ({
                            ...prev,
                            [voice.id]: {
                              storyId: currentTarget.storyId,
                              chapterId: e.target.value,
                            },
                          }))
                        }
                        className="min-h-[36px] rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-2.5 py-1 text-xs text-[#3B3328] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
                      >
                        <option value="full">Full Story</option>
                        {targetStory?.chapters.map((ch) => (
                          <option key={ch.id} value={ch.id}>
                            Ch. 0{ch.chapterNumber}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleAssignExistingVoice(voice.id)}
                        className="btn-organic inline-flex min-h-[36px] items-center rounded-lg bg-[#244B37] px-3 py-1.5 text-xs font-medium text-[#FBF6EA] whitespace-nowrap hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]"
                      >
                        Attach
                      </button>

                      <a
                        href={voice.url}
                        download={voice.fileName}
                        aria-label={`Download ${voice.label}`}
                        className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-2.5 text-[#645847] hover:text-[#244B37] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteVoice(voice.id)}
                        aria-label={`Delete ${voice.label}`}
                        className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-2.5 text-[#645847] hover:text-[#9B442E] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#B8AC96] dark:hover:text-[#F3B59B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Success Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-[#244B37]/30 bg-[#F7EFE0] p-4 shadow-lg dark:border-[#879A78]/40 dark:bg-[#1E2620]"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[#244B37] dark:text-[#879A78]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="font-ui text-sm font-semibold text-[#244B37] dark:text-[#F0E5C9]">
                {toast.title}
              </p>
              <p className="font-ui mt-1 text-xs leading-relaxed text-[#645847] dark:text-[#B8AC96]">
                {toast.message}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const targetId = toast.storyId;
                    setToast(null);
                    onOpenStory(targetId);
                  }}
                  className="font-ui text-xs font-semibold text-[#244B37] hover:underline hover:underline-offset-4 dark:text-[#879A78]"
                >
                  Listen in Story
                </button>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="font-ui text-xs font-medium text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
                >
                  Dismiss
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
              className="rounded-md p-1 text-[#645847] hover:bg-[#E6D7B6] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:bg-[#252E27]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
