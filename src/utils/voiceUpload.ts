import { StoredVoiceRecord } from '@/types/story';
import { getAuthToken } from '@/utils/firebase';

// Keep each JSON body safely under Vercel's 4.5MB serverless limit
const SINGLE_UPLOAD_MAX_BASE64_CHARS = 700_000; // keep request below 1 MB with JSON overhead
const CHUNK_SIZE_BASE64_CHARS = 700_000; // divisible by 4, ~525KB binary

export interface UploadVoiceParams {
  file: File;
  storyId?: string;
  chapterId?: string;
  label?: string;
  narratorName?: string;
  notes?: string;
  onProgress?: (percent: number, phase: string) => void;
}

function readFileAsDataUrl(
  file: File,
  onReadProgress?: (ratio: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onReadProgress?.(ev.loaded / ev.total);
      }
    };
    reader.onload = () => {
      onReadProgress?.(1);
      resolve(String(reader.result || ''));
    };
    reader.onerror = () => reject(new Error('Failed to read audio file.'));
    reader.readAsDataURL(file);
  });
}

async function postJsonWithXhr<T>(
  url: string,
  bodyPayload: Record<string, unknown>,
  onTransferProgress?: (ratio: number) => void
): Promise<T> {
  const token = await getAuthToken();
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Content-Type', 'application/json');
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onTransferProgress?.(ev.loaded / ev.total);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || '{}') as T & {
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(parsed);
        } else {
          reject(new Error(parsed.error || `Upload failed (${xhr.status}).`));
        }
      } catch {
        reject(new Error('Invalid server response during upload.'));
      }
    };

    xhr.onerror = () =>
      reject(new Error('Network error while uploading audio file.'));

    xhr.send(JSON.stringify(bodyPayload));
  });
}

export async function uploadVoiceFile({
  file,
  storyId,
  chapterId,
  label,
  narratorName,
  notes,
  onProgress,
}: UploadVoiceParams): Promise<StoredVoiceRecord> {
  if (file.size <= 0) throw new Error('The selected audio file is empty.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Audio files must be 8 MB or smaller.');
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!['wav', 'mp3', 'm4a', 'ogg', 'aac', 'webm'].includes(extension || '')) {
    throw new Error('Please choose a WAV, MP3, M4A, OGG, AAC, or WebM audio file.');
  }
  onProgress?.(4, 'Reading audio file...');

  const dataUrl = await readFileAsDataUrl(file, (ratio) => {
    const pct = Math.max(4, Math.min(25, Math.round(ratio * 25)));
    onProgress?.(pct, 'Preparing audio data...');
  });

  const cleanBase64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
  if (!cleanBase64) {
    throw new Error('Selected audio file appears to be empty.');
  }

  const resolvedLabel =
    (label || '').trim() ||
    file.name.replace(/\.[^.]+$/, '') ||
    'Custom Voice Recording';
  const resolvedNarrator = (narratorName || '').trim() || 'AI Studio Recording';
  const resolvedChapterId =
    chapterId && chapterId !== 'full' ? chapterId : undefined;

  if (cleanBase64.length <= SINGLE_UPLOAD_MAX_BASE64_CHARS) {
    onProgress?.(28, 'Uploading to story...');
    const res = await postJsonWithXhr<{ voice?: StoredVoiceRecord }>(
      '/api/upload-voice',
      {
        fileName: file.name,
        mimeType: file.type || '',
        dataBase64: cleanBase64,
        label: resolvedLabel,
        narratorName: resolvedNarrator,
        notes: (notes || '').trim(),
        storyId,
        chapterId: resolvedChapterId,
      },
      (ratio) => {
        const pct = Math.max(28, Math.min(92, 28 + Math.round(ratio * 64)));
        onProgress?.(pct, 'Uploading to story...');
      }
    );

    if (!res.voice) {
      throw new Error('Server did not return a voice record.');
    }
    return res.voice;
  }

  // Large file path: chunked upload to stay well within Vercel's 4.5MB payload cap
  const totalChunks = Math.ceil(cleanBase64.length / CHUNK_SIZE_BASE64_CHARS);
  const uploadId = `up-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE_BASE64_CHARS;
    const chunkBase64 = cleanBase64.slice(start, start + CHUNK_SIZE_BASE64_CHARS);
    const chunkBasePct = 28 + Math.round((i / totalChunks) * 60);
    const chunkRangePct = Math.max(1, Math.round(60 / totalChunks));

    onProgress?.(
      chunkBasePct,
      `Uploading audio chunk ${i + 1} of ${totalChunks}...`
    );

    await postJsonWithXhr<{ ok?: boolean }>(
      '/api/upload-voice-chunk',
      {
        uploadId,
        chunkIndex: i,
        dataBase64: chunkBase64,
      },
      (ratio) => {
        const pct = Math.min(
          89,
          chunkBasePct + Math.round(ratio * chunkRangePct)
        );
        onProgress?.(
          pct,
          `Uploading audio chunk ${i + 1} of ${totalChunks}...`
        );
      }
    );
  }

  onProgress?.(91, 'Saving audio track...');
  const completed = await postJsonWithXhr<{ voice?: StoredVoiceRecord }>(
    '/api/upload-voice-complete',
    {
      uploadId,
      totalChunks,
      fileName: file.name,
      mimeType: file.type || '',
      label: resolvedLabel,
      narratorName: resolvedNarrator,
      notes: (notes || '').trim(),
      storyId,
      chapterId: resolvedChapterId,
    }
  );

  if (!completed.voice) {
    throw new Error('Server did not return a voice record after assembly.');
  }

  return completed.voice;
}
