import dotenv from 'dotenv';
import express from 'express';
import path from 'path';

dotenv.config({ path: ['.env.local', '.env'], quiet: true });
import { GoogleGenAI } from '@google/genai';
import {
  assembleVoiceChunks,
  addAcceptedMemberEmail,
  createStoryComment,
  createWisdomPost,
  deleteWisdomPost,
  getPostReactionSummary,
  deleteStoryComment,
  deleteVoiceRecord,
  getAudioBinary,
  getCoverAsset,
  getMimeTypeForFilename,
  isNeonEnabled,
  listAllStoryComments,
  listAttachments,
  listStories,
  listStoryComments,
  listWisdomPosts,
  listVoices,
  removeAcceptedMemberEmail,
  removeStory,
  saveCoverAsset,
  saveStory,
  saveVoiceChunk,
  saveVoiceRecord,
  setPostReaction,
  setStoryAttachment,
  type PostReactionKind,
  type StoredVoiceRecord,
  type WisdomPostRecord,
} from './storage.ts';
import {
  type AuthenticatedRequest,
  optionalAuth,
  requireAuth,
  requireOwnerOrAdmin,
  requireOwner,
  requirePublisher,
  OWNER_EMAIL,
} from './middleware/auth.ts';

function sanitizeImageExt(fileName: string, mimeType: string): string {
  const ext = path.extname(fileName || '').toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return ext;
  if (mimeType.includes('png')) return '.png';
  if (mimeType.includes('webp')) return '.webp';
  return '.jpg';
}

const MAX_AUDIO_FILE_BYTES = 8 * 1024 * 1024;
const MAX_STORED_AUDIO_BYTES = 50 * 1024 * 1024;
const MAX_STORED_VOICE_COUNT = 50;
const MAX_CUSTOM_STORIES = 100;
const MAX_STORY_CHAPTERS = 30;
const MAX_STORY_TEXT_CHARS = 100_000;
const MAX_UPLOAD_CHUNKS = 16;

function createRateLimiter(windowMs: number, maxRequests: number): express.RequestHandler {
  const clients = new Map<string, { count: number; resetAt: number }>();
  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = clients.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      clients.set(key, entry);
    }
    entry.count += 1;
    if (clients.size > 5000) {
      for (const [clientKey, value] of clients) {
        if (value.resetAt <= now) clients.delete(clientKey);
      }
    }
    res.setHeader('RateLimit-Limit', String(maxRequests));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, maxRequests - entry.count)));
    if (entry.count > maxRequests) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
      res.status(429).json({ error: 'Too many requests. Please wait and try again later.' });
      return;
    }
    next();
  };
}

function decodeBase64Payload(value: string): Buffer {
  const clean = value.includes(',') ? value.slice(value.indexOf(',') + 1) : value;
  if (!clean || clean.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) {
    throw new Error('The uploaded file data is invalid. Please choose the file again.');
  }
  const buffer = Buffer.from(clean, 'base64');
  if (!buffer.length) throw new Error('The uploaded file is empty.');
  return buffer;
}

function validateAudioUpload(fileName: string, mimeType: string, buffer: Buffer): string {
  const ext = path.extname(fileName || '').toLowerCase();
  const allowed = new Set(['.wav', '.mp3', '.m4a', '.ogg', '.aac', '.webm']);
  if (!allowed.has(ext)) {
    throw new Error('Unsupported audio format. Use WAV, MP3, M4A, OGG, AAC, or WebM.');
  }
  if (buffer.length > MAX_AUDIO_FILE_BYTES) {
    throw new Error('Audio files must be 8 MB or smaller.');
  }
  const mime = (mimeType || '').toLowerCase().split(';')[0].trim();
  if (mime && mime !== 'application/octet-stream') {
    const accepted: Record<string, string[]> = {
      '.wav': ['audio/wav', 'audio/x-wav', 'audio/wave'],
      '.mp3': ['audio/mpeg', 'audio/mp3', 'audio/x-mp3'],
      '.m4a': ['audio/mp4', 'audio/x-m4a', 'audio/m4a'],
      '.ogg': ['audio/ogg', 'application/ogg'],
      '.aac': ['audio/aac', 'audio/aacp', 'audio/x-aac'],
      '.webm': ['audio/webm', 'video/webm'],
    };
    if (!accepted[ext].includes(mime)) {
      throw new Error('The selected file type does not match its filename.');
    }
  }
  const starts = (ascii: string, offset = 0) =>
    buffer.length >= offset + ascii.length &&
    buffer.subarray(offset, offset + ascii.length).toString('ascii') === ascii;
  const validSignature =
    (ext === '.wav' && starts('RIFF') && starts('WAVE', 8)) ||
    (ext === '.mp3' && (starts('ID3') || (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0))) ||
    (ext === '.m4a' && starts('ftyp', 4)) ||
    (ext === '.ogg' && starts('OggS')) ||
    (ext === '.aac' && buffer[0] === 0xff && (buffer[1] & 0xf6) === 0xf0) ||
    (ext === '.webm' && buffer.length >= 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3);
  if (!validSignature) {
    throw new Error('The uploaded file does not appear to be a valid audio file.');
  }
  return ext;
}

async function assertVoiceStorageCapacity(incomingBytes: number): Promise<void> {
  const existing = await listVoices();
  const usedBytes = existing.reduce((total, voice) => total + Math.max(0, voice.fileSize || 0), 0);
  if (existing.length >= MAX_STORED_VOICE_COUNT) {
    throw new Error(`Voice library is full (maximum ${MAX_STORED_VOICE_COUNT} recordings). Delete an old recording first.`);
  }
  if (usedBytes + incomingBytes > MAX_STORED_AUDIO_BYTES) {
    throw new Error('Voice storage limit reached (50 MB). Delete an old recording before uploading more audio.');
  }
}


function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Upload your own AI Studio voice file directly.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  // Apply the request limiter before parsing bodies so rejected traffic uses less memory.
  app.use('/api', createRateLimiter(15 * 60 * 1000, 300));
  // 2 MB supports 1 MB image uploads encoded as base64 while limiting abuse.
  app.use(express.json({ limit: '2mb' }));
  const voiceUploadLimit = createRateLimiter(60 * 60 * 1000, 5);
  const voiceChunkLimit = createRateLimiter(60 * 60 * 1000, 40);
  const ttsLimit = createRateLimiter(60 * 60 * 1000, 5);
  const storyWriteLimit = createRateLimiter(60 * 60 * 1000, 10);
  const commentWriteLimit = createRateLimiter(60 * 60 * 1000, 20);
  const wisdomWriteLimit = createRateLimiter(60 * 60 * 1000, 10);
  const requirePersistentStorage: express.RequestHandler = (_req, res, next) => {
    if (process.env.VERCEL && !isNeonEnabled()) {
      res.status(503).json({
        error: 'Persistent storage is not configured. Add DATABASE_URL to the Vercel project environment before uploading or publishing.',
      });
      return;
    }
    next();
  };

  app.get('/api/access', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({
      email: req.user?.email ?? null,
      isOwner: Boolean(req.user?.isOwner),
      canPublishStories: Boolean(req.user?.isPublisher),
      canManageContent: Boolean(req.user?.isAdmin),
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      storage: isNeonEnabled() ? 'neon' : 'local-development-only',
      persistentStorageReady: isNeonEnabled() || !process.env.VERCEL,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.get('/api/voices', async (_req, res) => {
    try {
      const savedVoices = await listVoices();
      res.json({ savedVoices });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load voices.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/attachments', async (_req, res) => {
    try {
      const attachments = await listAttachments();
      res.json({ attachments });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load attachments.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/attachments', requirePublisher, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { storyId, chapterId, voiceId } = req.body as {
        storyId?: string;
        chapterId?: string;
        voiceId?: string | null;
      };
      if (!storyId) {
        res.status(400).json({ error: 'storyId is required.' });
        return;
      }

      const attachment = await setStoryAttachment(storyId, chapterId, voiceId);
      res.json({ attachment });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to update attachment.';
      res.status(500).json({ error: message });
    }
  });

  // Single-request upload (works cleanly within Vercel 4.5MB payload cap)
  app.post('/api/upload-voice', requirePublisher, requirePersistentStorage, voiceUploadLimit, async (req: AuthenticatedRequest, res) => {
    try {
      const {
        fileName,
        mimeType,
        dataBase64,
        label,
        narratorName,
        notes,
        storyId,
        chapterId,
      } = req.body as {
        fileName?: string;
        mimeType?: string;
        dataBase64?: string;
        label?: string;
        narratorName?: string;
        notes?: string;
        storyId?: string;
        chapterId?: string;
      };

      if (!dataBase64 || !fileName) {
        res
          .status(400)
          .json({ error: 'Audio file data and fileName are required.' });
        return;
      }

      const buffer = decodeBase64Payload(dataBase64);
      const ext = validateAudioUpload(fileName, mimeType || '', buffer);
      await assertVoiceStorageCapacity(buffer.length);
      const id = `voice-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const savedFileName = `${id}${ext}`;

      const record: StoredVoiceRecord = {
        id,
        label:
          (label || '').trim() ||
          fileName.replace(/\.[^.]+$/, '') ||
          'Custom AI Studio Voice',
        narratorName: (narratorName || '').trim() || 'AI Studio Recording',
        source: 'uploaded',
        fileName: savedFileName,
        url: `/api/audio/${savedFileName}`,
        mimeType: getMimeTypeForFilename(savedFileName),
        fileSize: buffer.length,
        notes: (notes || '').trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      await saveVoiceRecord(record, buffer);

      if (storyId) {
        await setStoryAttachment(storyId, chapterId, record.id);
      }

      res.json({ voice: record });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save uploaded voice.';
      res.status(500).json({ error: message });
    }
  });

  // Chunked upload endpoints for larger audio files on serverless platforms (Vercel 4.5MB cap)
  app.post('/api/upload-voice-chunk', requirePublisher, requirePersistentStorage, voiceChunkLimit, async (req: AuthenticatedRequest, res) => {
    try {
      const { uploadId, chunkIndex, dataBase64 } = req.body as {
        uploadId?: string;
        chunkIndex?: number;
        dataBase64?: string;
      };
      if (!uploadId || !/^up-[a-zA-Z0-9-]{8,80}$/.test(uploadId) ||
          !Number.isInteger(chunkIndex) || chunkIndex < 0 || chunkIndex >= MAX_UPLOAD_CHUNKS ||
          !dataBase64 || dataBase64.length > 750_000 ||
          dataBase64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(dataBase64)) {
        res.status(400).json({
          error: 'Invalid upload chunk. Restart the upload and try again.',
        });
        return;
      }
      await saveVoiceChunk(uploadId, chunkIndex, dataBase64);
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to store audio chunk.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/upload-voice-complete', requirePublisher, requirePersistentStorage, voiceUploadLimit, async (req: AuthenticatedRequest, res) => {
    try {
      const {
        uploadId,
        totalChunks,
        fileName,
        mimeType,
        label,
        narratorName,
        notes,
        storyId,
        chapterId,
      } = req.body as {
        uploadId?: string;
        totalChunks?: number;
        fileName?: string;
        mimeType?: string;
        label?: string;
        narratorName?: string;
        notes?: string;
        storyId?: string;
        chapterId?: string;
      };

      if (!uploadId || !/^up-[a-zA-Z0-9-]{8,80}$/.test(uploadId) ||
          !Number.isInteger(totalChunks) || totalChunks < 1 || totalChunks > MAX_UPLOAD_CHUNKS ||
          !fileName) {
        res.status(400).json({
          error: 'Invalid upload details. Please restart the upload.',
        });
        return;
      }

      const buffer = await assembleVoiceChunks(uploadId, totalChunks);
      const ext = validateAudioUpload(fileName, mimeType || '', buffer);
      await assertVoiceStorageCapacity(buffer.length);
      const id = `voice-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const savedFileName = `${id}${ext}`;

      const record: StoredVoiceRecord = {
        id,
        label:
          (label || '').trim() ||
          fileName.replace(/\.[^.]+$/, '') ||
          'Custom AI Studio Voice',
        narratorName: (narratorName || '').trim() || 'AI Studio Recording',
        source: 'uploaded',
        fileName: savedFileName,
        url: `/api/audio/${savedFileName}`,
        mimeType: getMimeTypeForFilename(savedFileName),
        fileSize: buffer.length,
        notes: (notes || '').trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      await saveVoiceRecord(record, buffer);

      if (storyId) {
        await setStoryAttachment(storyId, chapterId, record.id);
      }

      res.json({ voice: record });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to finalize voice upload.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/tts', requireOwnerOrAdmin, requirePersistentStorage, ttsLimit, async (req: AuthenticatedRequest, res) => {
    try {
      const { text, voiceName, style, label, saveToVault, storyId, chapterId } =
        req.body as {
          text?: string;
          voiceName?: string;
          style?: string;
          label?: string;
          saveToVault?: boolean;
          storyId?: string;
          chapterId?: string;
        };

      const cleanText = (text || '').trim();
      if (!cleanText) {
        res.status(400).json({ error: 'Text to narrate is required.' });
        return;
      }

      if (cleanText.length > 1500) {
        res.status(400).json({
          error: 'Text exceeds maximum limit of 1500 characters per TTS generation.',
        });
        return;
      }

      const selectedVoice = voiceName || 'Kore';
      const stylePrompt =
        (style || '').trim() ||
        'Warm, gentle, unhurried bedtime storyteller reading to a child.';

      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: stylePrompt,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({
          error: 'No audio data returned from Gemini TTS. Please try again.',
        });
        return;
      }

      const wavBuffer = Buffer.from(base64Audio, 'base64');
      const id = `tts-${selectedVoice.toLowerCase()}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const savedFileName = `${id}.wav`;

      const record: StoredVoiceRecord = {
        id,
        label: (label || '').trim() || `${selectedVoice} Studio Narration`,
        narratorName: `Gemini Studio (${selectedVoice})`,
        source: 'gemini-tts',
        voiceName: selectedVoice,
        stylePrompt,
        fileName: savedFileName,
        url: `/api/audio/${savedFileName}`,
        mimeType: 'audio/wav',
        fileSize: wavBuffer.length,
        createdAt: new Date().toISOString(),
      };

      if (saveToVault !== false) {
        await assertVoiceStorageCapacity(wavBuffer.length);
        await saveVoiceRecord(record, wavBuffer);
      }

      if (storyId) {
        await setStoryAttachment(storyId, chapterId, record.id);
      }

      res.json({ voice: record });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to generate studio voice narration.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/voices/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const ok = await deleteVoiceRecord(req.params.id);
      if (!ok) {
        res.status(404).json({ error: 'Voice not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete voice.';
      res.status(500).json({ error: message });
    }
  });

  // Supports HTTP Range requests and caps chunk slices at 2MB for Vercel compatibility
  app.get('/api/audio/:filename', async (req, res) => {
    try {
      const asset = await getAudioBinary(req.params.filename);
      if (!asset) {
        res.status(404).json({ error: 'Audio file not found.' });
        return;
      }

      const total = asset.buffer.length;
      const MAX_SLICE = 2 * 1024 * 1024;
      const range = req.headers.range;

      if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        if (Number.isNaN(start) || start < 0 || start >= total) {
          res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
          return;
        }
        const requestedEnd = parts[1] ? parseInt(parts[1], 10) : total - 1;
        const safeRequestedEnd = Number.isNaN(requestedEnd)
          ? total - 1
          : requestedEnd;
        const end = Math.min(safeRequestedEnd, start + MAX_SLICE - 1, total - 1);
        const slice = asset.buffer.subarray(start, end + 1);

        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': slice.length,
          'Content-Type': asset.mimeType,
          'Cache-Control': 'public, max-age=31536000, immutable',
        });
        res.end(slice);
        return;
      }

      if (total > MAX_SLICE) {
        const slice = asset.buffer.subarray(0, MAX_SLICE);
        res.writeHead(206, {
          'Content-Range': `bytes 0-${slice.length - 1}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': slice.length,
          'Content-Type': asset.mimeType,
        });
        res.end(slice);
        return;
      }

      res.writeHead(200, {
        'Content-Length': total,
        'Content-Type': asset.mimeType,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000, immutable',
      });
      res.end(asset.buffer);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load audio.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/covers/:filename', async (req, res) => {
    try {
      const asset = await getCoverAsset(req.params.filename);
      if (!asset) {
        res.status(404).json({ error: 'Cover image not found.' });
        return;
      }
      res.setHeader('Content-Type', asset.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.end(asset.buffer);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load cover image.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/stories', async (_req, res) => {
    try {
      const stories = await listStories();
      res.json({ stories });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load stories.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/stories', requirePublisher, requirePersistentStorage, storyWriteLimit, async (req: AuthenticatedRequest, res) => {
    try {
      const incoming = req.body as {
        id?: string;
        title?: string;
        subtitle?: string;
        authorName?: string;
        ageRange?: string;
        description?: string;
        coverImageUrl?: string;
        coverUpload?: {
          fileName: string;
          mimeType: string;
          dataBase64: string;
        };
        tags?: string[];
        chapters?: Array<{
          id?: string;
          title: string;
          timeOfDay: string;
          text: string;
          imageSrc?: string;
          caption?: string;
          glossaryTerm?: string;
          glossaryArabic?: string;
          glossaryPronunciation?: string;
          glossaryMeaning?: string;
        }>;
      };

      if (typeof incoming.title !== 'string' || !incoming.title.trim()) {
        res.status(400).json({ error: 'Story title is required.' });
        return;
      }

      if (!Array.isArray(incoming.chapters) || incoming.chapters.length === 0) {
        res
          .status(400)
          .json({ error: 'At least one story chapter is required.' });
        return;
      }

      if (incoming.chapters.some((chapter) =>
        !chapter ||
        typeof chapter.title !== 'string' ||
        typeof chapter.timeOfDay !== 'string' ||
        typeof chapter.text !== 'string'
      )) {
        res.status(400).json({ error: 'Each chapter must include a title, time of day, and text.' });
        return;
      }
      if (incoming.chapters.length > MAX_STORY_CHAPTERS) {
        res.status(400).json({ error: `Stories may contain at most ${MAX_STORY_CHAPTERS} chapters.` });
        return;
      }
      if (incoming.title.trim().length > 120) {
        res.status(400).json({ error: 'Story titles must be 120 characters or fewer.' });
        return;
      }
      const storyTextChars = incoming.chapters.reduce(
        (total, chapter) => total + (typeof chapter.text === 'string' ? chapter.text.length : 0),
        0
      );
      if (storyTextChars > MAX_STORY_TEXT_CHARS) {
        res.status(400).json({ error: 'Story text exceeds the 100,000 character limit.' });
        return;
      }
      const existingStories = await listStories();
      const isUpdatingStory = Boolean(
        incoming.id && existingStories.some((story) => story.id === incoming.id)
      );
      if (!isUpdatingStory && existingStories.length >= MAX_CUSTOM_STORIES) {
        res.status(429).json({ error: 'The story library has reached its 100 custom-story limit.' });
        return;
      }

      let resolvedCoverUrl =
        incoming.coverImageUrl ||
        '/src/assets/images/scene_1_courtyard_garden_1795078342910.jpg';

      if (incoming.coverUpload?.dataBase64) {
        const imgBuffer = decodeBase64Payload(incoming.coverUpload.dataBase64);
        if (imgBuffer.length > 1024 * 1024) {
          res.status(400).json({ error: 'Cover images must be 1 MB or smaller.' });
          return;
        }
        const ext = sanitizeImageExt(
          incoming.coverUpload.fileName,
          incoming.coverUpload.mimeType
        );
        const validImage =
          (ext === '.png' && imgBuffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
          ((ext === '.jpg' || ext === '.jpeg') && imgBuffer[0] === 0xff && imgBuffer[1] === 0xd8 && imgBuffer[2] === 0xff) ||
          (ext === '.webp' && imgBuffer.subarray(0, 4).toString('ascii') === 'RIFF' && imgBuffer.subarray(8, 12).toString('ascii') === 'WEBP');
        if (!validImage) {
          res.status(400).json({ error: 'The cover upload is not a valid JPG, PNG, or WebP image.' });
          return;
        }
        const coverFileName = `cover-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 6)}${ext}`;
        await saveCoverAsset(
          coverFileName,
          getMimeTypeForFilename(coverFileName),
          imgBuffer
        );
        resolvedCoverUrl = `/api/covers/${coverFileName}`;
      }

      const storyId =
        incoming.id ||
        `story-${incoming.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 32)}-${Date.now().toString(36)}`;

      const formattedChapters = incoming.chapters.map((ch, idx) => {
        const paragraphs = ch.text
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p, pIdx) => ({
            id: `${storyId}-c${idx + 1}-p${pIdx + 1}`,
            text: p,
          }));

        return {
          id: ch.id || `${storyId}-ch-${idx + 1}`,
          chapterNumber: idx + 1,
          title: ch.title.trim() || `Chapter ${idx + 1}`,
          timeOfDay: ch.timeOfDay.trim() || 'Storytime',
          imageSrc: ch.imageSrc || resolvedCoverUrl,
          imageAlt: `Illustration for ${ch.title || incoming.title}`,
          caption:
            ch.caption?.trim() ||
            `Fig. ${idx + 1} — ${ch.title || incoming.title}`,
          paragraphs,
          glossary:
            ch.glossaryTerm && ch.glossaryMeaning
              ? {
                  term: ch.glossaryTerm.trim(),
                  arabic: ch.glossaryArabic?.trim() || undefined,
                  pronunciation: ch.glossaryPronunciation?.trim() || '—',
                  meaning: ch.glossaryMeaning.trim(),
                }
              : undefined,
        };
      });

      const storyRecord = {
        id: storyId,
        title: incoming.title.trim(),
        subtitle:
          incoming.subtitle?.trim() ||
          `Shared by ${incoming.authorName?.trim() || 'Community Storyteller'}`,
        authorName: incoming.authorName?.trim() || 'Community Storyteller',
        ageRange: incoming.ageRange?.trim() || 'Ages 4–9',
        description:
          incoming.description?.trim() ||
          formattedChapters[0]?.paragraphs[0]?.text.slice(0, 160) ||
          'A gentle children’s bedtime story.',
        coverImage: resolvedCoverUrl,
        tags:
          incoming.tags && incoming.tags.length > 0
            ? incoming.tags
            : ['Children audio story', 'Family storytime'],
        chapters: formattedChapters,
        createdAt: new Date().toISOString(),
        isBuiltIn: false,
      };

      await saveStory(storyRecord);
      res.json({ story: storyRecord });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to publish story.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/stories/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      await removeStory(req.params.id);
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete story.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/wisdom', async (_req, res) => {
    try {
      const posts = await listWisdomPosts();
      res.json({
        posts: posts.map((post) => ({
          id: post.id,
          type: post.type,
          category: post.category,
          arabic: post.arabic,
          translation: post.translation,
          source: post.source,
          reflection: post.reflection,
          authorName: post.authorName,
          createdAt: post.createdAt,
        })),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load community wisdom.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/wisdom', requireAuth, requirePersistentStorage, wisdomWriteLimit, async (req: AuthenticatedRequest, res) => {
    try {
      const incoming = req.body as {
        type?: string;
        category?: string;
        arabic?: string;
        translation?: string;
        source?: string;
        reflection?: string;
      };
      const categories = new Set([
        'Kindness',
        'Charity (Sadaqah)',
        'Patience (Sabr)',
        'Gratitude (Shukr)',
        'Character & Truth',
        'Knowledge & Wisdom',
      ]);
      const postType = incoming.type;
      const category = (incoming.category || '').trim();
      const arabic = (incoming.arabic || '').trim();
      const translation = (incoming.translation || '').trim();
      const source = (incoming.source || '').trim();
      const reflection = (incoming.reflection || '').trim();

      if (postType !== 'ayat' && postType !== 'hadith') {
        res.status(400).json({ error: 'Choose either a Quranic ayat or a Hadith.' });
        return;
      }
      if (!categories.has(category)) {
        res.status(400).json({ error: 'Choose a valid wisdom category.' });
        return;
      }
      if (!translation || translation.length > 1200 || !source || source.length > 240) {
        res.status(400).json({ error: 'Add an English meaning (max 1,200 characters) and a source (max 240 characters).' });
        return;
      }
      if (arabic.length > 2000 || reflection.length > 600) {
        res.status(400).json({ error: 'Arabic text must be 2,000 characters or fewer and the reflection must be 600 characters or fewer.' });
        return;
      }
      const existing = await listWisdomPosts();
      if (existing.length >= 500 || existing.filter((post) => post.authorUid === req.user?.uid).length >= 50) {
        res.status(429).json({ error: 'The community wisdom posting limit has been reached.' });
        return;
      }
      const post: WisdomPostRecord = {
        id: `wisdom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        type: postType,
        category,
        arabic,
        translation,
        source,
        reflection,
        authorName: (req.user?.name || req.user?.email || 'Community member').slice(0, 60),
        authorUid: req.user!.uid,
        createdAt: new Date().toISOString(),
      };
      res.status(201).json({ post: await createWisdomPost(post) });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to publish community wisdom.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/reactions', optionalAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const postId = String(req.query.postId || '').trim().slice(0, 120);
      if (!postId) {
        res.status(400).json({ error: 'postId query parameter is required.' });
        return;
      }
      res.json({ summary: await getPostReactionSummary(postId, req.user?.uid || '') });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load reactions.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/reactions', requireAuth, requirePersistentStorage, commentWriteLimit, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId, reaction } = req.body as { postId?: string; reaction?: string | null };
      const cleanPostId = (postId || '').trim().slice(0, 120);
      const allowed = new Set(['like', 'love', 'insightful']);
      if (!cleanPostId || (reaction !== null && !allowed.has(reaction || ''))) {
        res.status(400).json({ error: 'Choose a valid post and reaction.' });
        return;
      }
      const summary = await setPostReaction(cleanPostId, req.user!.uid, (reaction || null) as PostReactionKind | null);
      res.json({ summary });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save reaction.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/comments', optionalAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const storyId = String(req.query.storyId || '').trim();
      if (!storyId) {
        res.status(400).json({ error: 'storyId query parameter is required.' });
        return;
      }
      const comments = await listStoryComments(storyId);
      res.json({
        comments: comments.map((comment) => ({
          id: comment.id,
          storyId: comment.storyId,
          displayName: comment.displayName,
          body: comment.body,
          createdAt: comment.createdAt,
          parentId: comment.parentId,
          isMine: Boolean(req.user?.uid && comment.authorUid === req.user.uid),
        })),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load kind notes.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/comments', requireAuth, requirePersistentStorage, commentWriteLimit, async (req: AuthenticatedRequest, res) => {
    try {
      const { storyId, parentId, body } = req.body as {
        storyId?: string;
        parentId?: number;
        body?: string;
      };
      const cleanStoryId = (storyId || '').trim().slice(0, 120);
      const cleanName = (req.user?.name || req.user?.email || 'Community member').trim().slice(0, 60);
      const cleanBody = (body || '').trim().slice(0, 400);
      const cleanParentId = parentId === undefined || parentId === null ? undefined : Number(parentId);

      if (!cleanStoryId) {
        res.status(400).json({ error: 'A post ID is required.' });
        return;
      }
      if (cleanBody.length < 2) {
        res.status(400).json({ error: 'Comments and replies must contain at least 2 characters.' });
        return;
      }
      if (parentId !== undefined && (!Number.isInteger(cleanParentId) || cleanParentId! < 1)) {
        res.status(400).json({ error: 'Invalid reply target.' });
        return;
      }
      const existingComments = await listStoryComments(cleanStoryId);
      if (existingComments.length >= 100) {
        res.status(429).json({ error: 'This post has reached its 100-comment limit.' });
        return;
      }
      if (cleanParentId !== undefined) {
        const parent = existingComments.find((comment) => comment.id === cleanParentId);
        if (!parent || parent.parentId) {
          res.status(400).json({ error: 'Replies must target an existing top-level comment.' });
          return;
        }
      }
      const comment = await createStoryComment(
        cleanStoryId,
        cleanName,
        cleanBody,
        cleanParentId,
        req.user!.uid,
        req.user?.email
      );
      res.json({ comment: { ...comment, isMine: true, authorUid: undefined, authorEmail: undefined } });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save kind note.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/comments/:id', requireAuth, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        res.status(400).json({ error: 'Invalid comment ID.' });
        return;
      }
      const ok = await deleteStoryComment(id, req.user!.uid, Boolean(req.user?.isAdmin));
      if (!ok) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete kind note.';
      res.status(500).json({ error: message });
    }
  });

  // Admin member management endpoints (server-authoritative)
  app.get('/api/admin/overview', requireOwner, async (_req: AuthenticatedRequest, res) => {
    try {
      const [stories, wisdom, comments, voices] = await Promise.all([
        listStories(), listWisdomPosts(), listAllStoryComments(), listVoices(),
      ]);
      res.json({
        counts: {
          stories: stories.length,
          wisdomPosts: wisdom.length,
          comments: comments.length,
          voices: voices.length,
        },
        recentWisdom: wisdom.slice(0, 50),
        recentComments: comments.slice(0, 50),
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load admin overview.' });
    }
  });

  app.get('/api/admin/members', requireOwner, requirePersistentStorage, async (_req: AuthenticatedRequest, res) => {
    try {
      const configured = (process.env.ACCEPTED_MEMBER_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean);
      const members = Array.from(new Set([...configured, ...await getAcceptedMemberEmails()]));
      res.json({ owner: OWNER_EMAIL, members });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load accepted publishers.' });
    }
  });

  app.post('/api/admin/members', requireOwner, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { email } = req.body as { email?: string };
      const normalizedEmail = (email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail === OWNER_EMAIL.toLowerCase()) {
        res.status(400).json({ error: 'Enter a valid email address other than the owner account.' });
        return;
      }
      const configured = (process.env.ACCEPTED_MEMBER_EMAILS || '').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
      const current = Array.from(new Set([...configured, ...await getAcceptedMemberEmails()]));
      if (current.includes(normalizedEmail)) {
        res.status(409).json({ error: 'This publisher is already accepted.' });
        return;
      }
      if (current.length >= 10) {
        res.status(429).json({ error: 'A maximum of 10 additional accepted publishers is allowed.' });
        return;
      }
      await addAcceptedMemberEmail(normalizedEmail);
      res.json({ ok: true, email: normalizedEmail });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to accept publisher.' });
    }
  });

  app.delete('/api/admin/members', requireOwner, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { email } = req.body as { email?: string };
      const normalizedEmail = (email || '').trim().toLowerCase();
      if (!normalizedEmail) {
        res.status(400).json({ error: 'A valid email address is required.' });
        return;
      }
      const configured = (process.env.ACCEPTED_MEMBER_EMAILS || '').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
      if (configured.includes(normalizedEmail)) {
        res.status(400).json({ error: 'This address is configured in ACCEPTED_MEMBER_EMAILS. Remove it from Vercel environment settings first.' });
        return;
      }
      await removeAcceptedMemberEmail(normalizedEmail);
      res.json({ ok: true, email: normalizedEmail });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to remove publisher.' });
    }
  });

  app.delete('/api/admin/wisdom/:id', requireOwner, requirePersistentStorage, async (req, res) => {
    try {
      const ok = await deleteWisdomPost(req.params.id);
      if (!ok) {
        res.status(404).json({ error: 'Community post not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to delete community post.' });
    }
  });

  app.delete('/api/admin/comments/:id', requireOwner, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        res.status(400).json({ error: 'Invalid comment ID.' });
        return;
      }
      const ok = await deleteStoryComment(id, req.user!.uid, true);
      if (!ok) {
        res.status(404).json({ error: 'Comment not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to moderate comment.' });
    }
  });

  return app;
}
