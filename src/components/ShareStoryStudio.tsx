import { ChangeEvent, FormEvent, useState, useEffect } from 'react';
import {
  ArrowLeft,
  FileAudio,
  ImagePlus,
  Loader2,
  Lock,
  LogIn,
  Plus,
  Trash2,
} from 'lucide-react';
import { ARTWORK_GALLERY } from '@/data/storyData';
import { StoredVoiceRecord } from '@/types/story';
import { uploadVoiceFile } from '@/utils/voiceUpload';
import { auth, signInWithGoogle, onAuthStateChanged, getAuthHeaders } from '@/utils/firebase';

interface ShareStoryStudioProps {
  savedVoices: StoredVoiceRecord[];
  onPublished: (storyId: string) => Promise<void>;
  onCancel: () => void;
}

interface DraftChapter {
  title: string;
  timeOfDay: string;
  text: string;
  imageSrc: string;
  glossaryTerm: string;
  glossaryArabic: string;
  glossaryMeaning: string;
}

export function ShareStoryStudio({
  savedVoices,
  onPublished,
  onCancel,
}: ShareStoryStudioProps) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSigningIn(false);
    }
  };

  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [ageRange, setAgeRange] = useState('Ages 4–9');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState(
    'Islamic stories for kids, Kids bedtime story, Kindness in Islam, Family storytime'
  );
  const [coverImageUrl, setCoverImageUrl] = useState(ARTWORK_GALLERY[0].url);
  const [coverUpload, setCoverUpload] = useState<{
    fileName: string;
    mimeType: string;
    dataBase64: string;
  } | null>(null);

  const [chapters, setChapters] = useState<DraftChapter[]>([
    {
      title: 'The Morning Intention',
      timeOfDay: 'Warm Morning',
      text: '',
      imageSrc: ARTWORK_GALLERY[0].url,
      glossaryTerm: '',
      glossaryArabic: '',
      glossaryMeaning: '',
    },
  ]);

  const [selectedExistingVoiceId, setSelectedExistingVoiceId] = useState('');
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [voiceNarratorName, setVoiceNarratorName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCoverUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      if (file.size <= 1024 * 1024) {
        setCoverUpload({
          fileName: file.name,
          mimeType: file.type || 'image/jpeg',
          dataBase64: rawDataUrl,
        });
        setCoverImageUrl(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setErrorMessage('This image is too large to upload. Please choose an image smaller than 1 MB.');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
        const base64Payload = compressedDataUrl.split(',')[1] || '';
        const compressedBytes = Math.floor((base64Payload.length * 3) / 4);
        if (compressedBytes > 1024 * 1024) {
          setErrorMessage('The compressed cover image is still over 1 MB. Please choose a smaller image.');
          return;
        }
        setCoverUpload({
          fileName: file.name.replace(/\.[^.]+$/, '.jpg'),
          mimeType: 'image/jpeg',
          dataBase64: compressedDataUrl,
        });
        setCoverImageUrl(compressedDataUrl);
      };
      img.onerror = () => {
        setErrorMessage('The selected image could not be processed. Please choose a JPG, PNG, or WebP image.');
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const addChapter = () => {
    const nextArt =
      ARTWORK_GALLERY[chapters.length % ARTWORK_GALLERY.length].url;
    setChapters((prev) => [
      ...prev,
      {
        title: `Chapter ${prev.length + 1}`,
        timeOfDay: 'Afternoon',
        text: '',
        imageSrc: nextArt,
        glossaryTerm: '',
        glossaryArabic: '',
        glossaryMeaning: '',
      },
    ]);
  };

  const updateChapter = (
    idx: number,
    field: keyof DraftChapter,
    value: string
  ) => {
    setChapters((prev) =>
      prev.map((ch, i) => (i === idx ? { ...ch, [field]: value } : ch))
    );
  };

  const removeChapter = (idx: number) => {
    if (chapters.length <= 1) return;
    setChapters((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!user) {
      setErrorMessage('Please sign in with your Gmail account to publish a story.');
      return;
    }

    if (!title.trim()) {
      setErrorMessage('Please enter a story title.');
      return;
    }

    const validChapters = chapters.filter((ch) => ch.text.trim().length > 0);
    if (validChapters.length === 0) {
      setErrorMessage('Please write story text for at least one chapter.');
      return;
    }

    setIsSubmitting(true);

    try {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const authHeaders = await getAuthHeaders();
      const storyRes = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          title: title.trim(),
          authorName: authorName.trim() || user.displayName || 'Verified Storyteller',
          ageRange: ageRange.trim() || 'Ages 4–9',
          description: description.trim(),
          coverImageUrl: coverUpload ? undefined : coverImageUrl,
          coverUpload: coverUpload ?? undefined,
          tags,
          chapters: validChapters,
        }),
      });

      const storyPayload = (await storyRes.json()) as {
        story?: { id: string };
        error?: string;
      };
      if (!storyRes.ok || !storyPayload.story) {
        throw new Error(storyPayload.error || 'Could not publish story.');
      }

      const publishedId = storyPayload.story.id;

      if (voiceFile) {
        await uploadVoiceFile({
          file: voiceFile,
          label: `${title.trim()} — Full Narration`,
          narratorName: voiceNarratorName.trim() || user.displayName || 'AI Studio Voice',
          storyId: publishedId,
        });
      } else if (selectedExistingVoiceId) {
        await fetch('/api/attachments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify({
            storyId: publishedId,
            voiceId: selectedExistingVoiceId,
          }),
        });
      }

      await onPublished(publishedId);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to publish story.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthChecking) {
    return (
      <div className="mx-auto flex max-w-[1000px] items-center justify-center px-4 py-24 text-center">
        <p className="font-ui text-sm text-[#645847] dark:text-[#B8AC96]">
          Verifying session...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-8 sm:p-12 dark:border-[#334137] dark:bg-[#1E2620]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-[#D4C3A3] bg-[#FBF6EA] text-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#879A78]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>

          <h1 className="font-display mt-5 text-3xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
            Gmail Verification Required to Add Stories
          </h1>
          <p className="font-prose mt-3 text-base leading-relaxed text-[#645847] dark:text-[#B8AC96]">
            To keep our children’s library safe, warm, and trusted, publishing new stories requires verifying your Gmail account.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleSignIn}
              className="btn-organic inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#244B37] px-6 py-2.5 text-sm font-medium text-[#FBF6EA] transition-colors hover:bg-[#1B3A2A] dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]"
            >
              {isSigningIn ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isSigningIn ? 'Signing in...' : 'Sign In with Gmail'}</span>
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="btn-organic inline-flex min-h-[44px] items-center rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-5 py-2.5 text-sm font-medium text-[#3B3328] hover:bg-[#E6D7B6] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              Back to Library
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#D4C3A3] pb-6 dark:border-[#334137]">
        <button
          type="button"
          onClick={onCancel}
          className="font-ui mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#645847] hover:text-[#244B37] dark:text-[#B8AC96] dark:hover:text-[#F0E5C9]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Story Library</span>
        </button>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-normal text-[#244B37] sm:text-4xl dark:text-[#F0E5C9]">
              Share a Story &amp; Voice
            </h1>
            <p className="font-prose mt-2 text-sm text-[#645847] sm:text-base dark:text-[#B8AC96]">
              Publishing as <span className="font-semibold text-[#244B37] dark:text-[#879A78]">{user.displayName || user.email}</span> (Verified Gmail).
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Story Details */}
        <section className="rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
          <h2 className="font-display text-xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
            <span className="font-ui mr-2 text-xs font-semibold tracking-wider text-[#8B6735] dark:text-[#C99F61]">01.</span>
            Story Details &amp; Cover Art
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="story-title"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Story Title
              </label>
              <input
                id="story-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Amina’s Basket of Dates"
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              />
            </div>

            <div>
              <label
                htmlFor="story-author"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Author / Storyteller Name
              </label>
              <input
                id="story-author"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={user.displayName || 'Umm Yusuf'}
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              />
            </div>

            <div>
              <label
                htmlFor="story-age"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Age Range
              </label>
              <input
                id="story-age"
                type="text"
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                placeholder="Ages 4–9"
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="story-desc"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Short Description
              </label>
              <textarea
                id="story-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A gentle bedtime story about kindness, sharing, and gratitude..."
                className="w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] p-3.5 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="story-tags"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Tags (comma separated)
              </label>
              <input
                id="story-tags"
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              />
            </div>

            <div className="sm:col-span-2">
              <p className="font-ui mb-2 text-xs font-medium text-[#645847] dark:text-[#B8AC96]">
                Choose Cover Illustration or Upload Custom Artwork
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {ARTWORK_GALLERY.map((art) => (
                  <button
                    key={art.url}
                    type="button"
                    onClick={() => {
                      setCoverUpload(null);
                      setCoverImageUrl(art.url);
                    }}
                    className={`overflow-hidden rounded-lg border-2 transition-opacity ${
                      !coverUpload && coverImageUrl === art.url
                        ? 'border-[#244B37] dark:border-[#879A78]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={art.url}
                      alt={art.label}
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </button>
                ))}
                <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#D4C3A3] bg-[#FBF6EA] p-2 text-center text-[11px] font-medium text-[#645847] hover:border-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#B8AC96]">
                  <ImagePlus className="mb-1 h-4 w-4" aria-hidden="true" />
                  <span>{coverUpload ? 'Uploaded' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Chapters */}
        <section className="rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
              <span className="font-ui mr-2 text-xs font-semibold tracking-wider text-[#8B6735] dark:text-[#C99F61]">02.</span>
              Story Chapters
            </h2>
            <button
              type="button"
              onClick={addChapter}
              className="btn-organic inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-1.5 text-xs font-medium text-[#3B3328] hover:bg-[#E6D7B6] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Chapter</span>
            </button>
          </div>

          <div className="mt-5 space-y-6">
            {chapters.map((ch, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#D4C3A3] bg-[#FBF6EA] p-5 dark:border-[#334137] dark:bg-[#161C18]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-ui text-xs font-semibold text-[#8B6735] uppercase dark:text-[#C99F61]">
                    Chapter 0{idx + 1}
                  </span>
                  {chapters.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeChapter(idx)}
                      className="inline-flex items-center gap-1 text-xs text-[#645847] hover:text-[#9B442E] dark:text-[#B8AC96] dark:hover:text-[#F3B59B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={ch.title}
                    onChange={(e) => updateChapter(idx, 'title', e.target.value)}
                    placeholder="Chapter title"
                    className="min-h-[40px] rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-3 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
                  />
                  <input
                    type="text"
                    value={ch.timeOfDay}
                    onChange={(e) =>
                      updateChapter(idx, 'timeOfDay', e.target.value)
                    }
                    placeholder="Setting / time of day (e.g., Golden Sunset)"
                    className="min-h-[40px] rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-3 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
                  />
                  <textarea
                    rows={5}
                    value={ch.text}
                    onChange={(e) => updateChapter(idx, 'text', e.target.value)}
                    placeholder="Write or paste the story paragraphs for this chapter..."
                    className="sm:col-span-2 rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] p-3.5 text-sm leading-relaxed text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Voice Attachment */}
        <section className="rounded-2xl border border-[#D4C3A3] bg-[#F7EFE0] p-6 sm:p-8 dark:border-[#334137] dark:bg-[#1E2620]">
          <h2 className="font-display text-xl font-normal text-[#244B37] dark:text-[#F0E5C9]">
            <span className="font-ui mr-2 text-xs font-semibold tracking-wider text-[#8B6735] dark:text-[#C99F61]">03.</span>
            Attach Voice Recording (Optional)
          </h2>
          <p className="font-prose mt-1 text-sm text-[#645847] dark:text-[#B8AC96]">
            Upload your voice file from AI Studio now, or attach a voice later in
            Voice Studio.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="share-voice-file"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Upload Voice File (.wav, .mp3, .m4a)
              </label>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] hover:border-[#244B37] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]">
                <FileAudio
                  className="h-4 w-4 shrink-0 text-[#244B37] dark:text-[#879A78]"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {voiceFile ? voiceFile.name : 'Choose AI Studio audio file...'}
                </span>
                <input
                  id="share-voice-file"
                  type="file"
                  accept="audio/*,.wav,.mp3,.m4a,.ogg,.aac,.webm"
                  onChange={(e) => setVoiceFile(e.target.files?.[0] ?? null)}
                  className="sr-only"
                />
              </label>
            </div>

            <div>
              <label
                htmlFor="share-narrator-name"
                className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
              >
                Voice / Narrator Name
              </label>
              <input
                id="share-narrator-name"
                type="text"
                value={voiceNarratorName}
                onChange={(e) => setVoiceNarratorName(e.target.value)}
                placeholder={user.displayName || 'AI Studio Sulafat'}
                className="min-h-[44px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3.5 py-2 text-sm text-[#3B3328] placeholder:text-[#736553] focus:border-[#244B37] focus:outline-none dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
              />
            </div>

            {savedVoices.length > 0 && !voiceFile && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="share-existing-voice"
                  className="font-ui mb-1.5 block text-xs font-medium text-[#645847] dark:text-[#B8AC96]"
                >
                  Or pick an already saved voice from your Voice Vault
                </label>
                <select
                  id="share-existing-voice"
                  value={selectedExistingVoiceId}
                  onChange={(e) => setSelectedExistingVoiceId(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-[#D4C3A3] bg-[#FBF6EA] px-3 py-2 text-sm text-[#3B3328] dark:border-[#334137] dark:bg-[#161C18] dark:text-[#F0E5C9]"
                >
                  <option value="">None (attach later)</option>
                  {savedVoices.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} ({v.narratorName})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>

        {errorMessage && (
          <p
            role="alert"
            className="font-ui rounded-lg border border-[#9B442E]/30 bg-[#9B442E]/10 px-4 py-3 text-xs font-medium text-[#9B442E] dark:border-[#F3B59B]/40 dark:bg-[#9B442E]/20 dark:text-[#F3B59B]"
          >
            {errorMessage}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="btn-organic inline-flex min-h-[44px] items-center rounded-lg border border-[#D4C3A3] bg-[#F7EFE0] px-5 py-2 text-sm font-medium text-[#3B3328] hover:bg-[#E6D7B6] dark:border-[#334137] dark:bg-[#1E2620] dark:text-[#F0E5C9]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-organic inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#244B37] px-6 py-2 text-sm font-medium text-[#FBF6EA] transition-colors hover:bg-[#1B3A2A] disabled:opacity-50 dark:bg-[#3A6F52] dark:text-[#F0E5C9] dark:hover:bg-[#2E5A42]"
          >
            {isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{isSubmitting ? 'Publishing...' : 'Publish to Story Library'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
