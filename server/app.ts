import dotenv from 'dotenv';
import express from 'express';
import path from 'path';

dotenv.config({ path: ['.env.local', '.env'], quiet: true });
import { GoogleGenAI } from '@google/genai';
import {
  assembleVoiceChunks,
  createBookOrder,
  createEnquiry,
  createStoryComment,
  deleteBookOrder,
  deleteEnquiry,
  deleteStoryComment,
  deleteVoiceRecord,
  deleteWisdomItem,
  getAppSetting,
  getAudioBinary,
  getCoverAsset,
  getMimeTypeForFilename,
  getStorageStats,
  getStoryById,
  isNeonEnabled,
  listAttachments,
  listAllStoryComments,
  listBookOrders,
  listEnquiries,
  listStories,
  listStoryComments,
  listVoices,
  listWisdomItems,
  getPostReactionSummary,
  setPostReaction,
  removeStory,
  saveCoverAsset,
  saveStory,
  saveVoiceChunk,
  saveVoiceRecord,
  saveWisdomItem,
  setAppSetting,
  setStoryAttachment,
  updateBookOrderNotification,
  updateBookOrderStatus,
  updateEnquiryNotification,
  updateEnquiryStatus,
  type EnquiryStatus,
  type EnquiryTopic,
  type OrderStatus,
  type StoredBookOrderImage,
  type StoredVoiceRecord,
  type StoredWisdomItem,
  type PostReactionKind,
} from './storage.ts';
import { KOLPONA_ROUTING_EMAILS, sendNotificationEmail } from './notify.ts';
import {
  type AuthenticatedRequest,
  requireAuth,
  requirePublisher,
  requireOwnerOrAdmin,
  optionalAuth,
  addAllowedMember,
  removeAllowedMember,
  getAllowedMembers,
  OWNER_EMAIL,
} from './middleware/auth.ts';

const MAX_AUDIO_BYTES = 8 * 1024 * 1024;
const MAX_COVER_BYTES = 1 * 1024 * 1024;
const MAX_STORED_AUDIO_BYTES = 50 * 1024 * 1024;
const MAX_STORED_VOICE_COUNT = 50;
const MAX_UPLOAD_CHUNKS = 16;
const MAX_CHUNK_BASE64_CHARS = 750_000;
const PINNED_HADITH_SETTING_KEY = 'pinned_hadith_id';
const DEFAULT_PINNED_HADITH_ID = 'every-good-deed';

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) {
    return false;
  }
  bucket.count += 1;
  return true;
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
  const allowedExts = new Set(['.wav', '.mp3', '.m4a', '.ogg', '.aac', '.webm']);
  if (!allowedExts.has(ext)) {
    throw new Error('Unsupported audio format. Use WAV, MP3, M4A, OGG, AAC, or WebM.');
  }
  if (buffer.length > MAX_AUDIO_BYTES) {
    throw new Error('Audio files must be 8 MB or smaller.');
  }
  const mime = (mimeType || '').toLowerCase().split(';')[0].trim();
  const acceptedMime: Record<string, string[]> = {
    '.wav': ['audio/wav', 'audio/x-wav', 'audio/wave'],
    '.mp3': ['audio/mpeg', 'audio/mp3', 'audio/x-mp3'],
    '.m4a': ['audio/mp4', 'audio/x-m4a', 'audio/m4a'],
    '.ogg': ['audio/ogg', 'application/ogg'],
    '.aac': ['audio/aac', 'audio/aacp', 'audio/x-aac'],
    '.webm': ['audio/webm', 'video/webm'],
  };
  if (mime && mime !== 'application/octet-stream' && !acceptedMime[ext].includes(mime)) {
    throw new Error('The selected file type does not match its filename.');
  }
  const starts = (value: string, offset = 0) =>
    buffer.length >= offset + value.length &&
    buffer.subarray(offset, offset + value.length).toString('ascii') === value;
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
    throw new Error('Voice library is full (maximum 50 recordings). Delete an old recording first.');
  }
  if (usedBytes + incomingBytes > MAX_STORED_AUDIO_BYTES) {
    throw new Error('Voice storage limit reached (50 MB). Delete an old recording before uploading more audio.');
  }
}

function sanitizeExtension(fileName: string, mimeType: string): string {
  const ext = path.extname(fileName || '').toLowerCase();
  const allowedExts = ['.wav', '.mp3', '.m4a', '.ogg', '.aac', '.webm'];
  if (allowedExts.includes(ext)) return ext;
  if (mimeType.includes('wav')) return '.wav';
  if (mimeType.includes('mpeg') || mimeType.includes('mp3')) return '.mp3';
  if (mimeType.includes('mp4') || mimeType.includes('m4a')) return '.m4a';
  if (mimeType.includes('ogg')) return '.ogg';
  if (mimeType.includes('aac')) return '.aac';
  if (mimeType.includes('webm')) return '.webm';
  return '.wav';
}

function sanitizeImageExt(fileName: string, mimeType: string): string {
  const ext = path.extname(fileName || '').toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return ext;
  if (mimeType.includes('png')) return '.png';
  if (mimeType.includes('webp')) return '.webp';
  return '.jpg';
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
  app.use('/api', (req, res, next) => {
    const key = `global:${req.ip || req.socket.remoteAddress || 'unknown'}`;
    if (!checkRateLimit(key, 300, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please wait and try again later.' });
      return;
    }
    next();
  });
  app.use(express.json({ limit: '4mb' }));
  const requirePersistentStorage: express.RequestHandler = (_req, res, next) => {
    if (process.env.VERCEL && !isNeonEnabled()) {
      res.status(503).json({
        error: 'Persistent storage is not configured. Add DATABASE_URL to Vercel before publishing or uploading.',
      });
      return;
    }
    next();
  };

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      storage: isNeonEnabled() ? 'neon' : 'local',
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.get('/api/auth/me', optionalAuth, (req: AuthenticatedRequest, res) => {
    if (!req.user) {
      res.json({
        authenticated: false,
        email: null,
        name: null,
        isOwner: false,
        isAdmin: false,
      });
      return;
    }
    res.json({
      authenticated: true,
      email: req.user.email ?? null,
      name: req.user.name ?? null,
      isOwner: req.user.isOwner,
      isAdmin: req.user.isAdmin,
      isPublisher: req.user.isPublisher,
    });
  });

  app.get('/api/access', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({
      email: req.user?.email ?? null,
      isOwner: Boolean(req.user?.isOwner),
      canPublishStories: Boolean(req.user?.isPublisher),
      canManageContent: Boolean(req.user?.isAdmin),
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
  app.post('/api/upload-voice', requirePublisher, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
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
        res.status(400).json({ error: 'Audio file data and fileName are required.' });
        return;
      }
      const buffer = decodeBase64Payload(dataBase64);
      const ext = validateAudioUpload(fileName, mimeType || '', buffer);
      const uploadRateKey = `voice-upload:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(uploadRateKey, 5, 60 * 60 * 1000)) {
        res.status(429).json({ error: 'Hourly upload limit reached (5 uploads). Please try again later.' });
        return;
      }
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
  app.post('/api/upload-voice-chunk', requirePublisher, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { uploadId, chunkIndex, dataBase64 } = req.body as {
        uploadId?: string;
        chunkIndex?: number;
        dataBase64?: string;
      };
      if (
        !uploadId || !/^up-[a-zA-Z0-9-]{8,80}$/.test(uploadId) ||
        !Number.isInteger(chunkIndex) || (chunkIndex as number) < 0 ||
        (chunkIndex as number) >= MAX_UPLOAD_CHUNKS ||
        !dataBase64 || dataBase64.length > MAX_CHUNK_BASE64_CHARS ||
        dataBase64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(dataBase64)
      ) {
        res.status(400).json({ error: 'Invalid upload chunk. Restart the upload and try again.' });
        return;
      }
      const chunkRateKey = `voice-chunk:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(chunkRateKey, 40, 60 * 60 * 1000)) {
        res.status(429).json({ error: 'Hourly audio chunk limit reached. Please restart later.' });
        return;
      }
      await saveVoiceChunk(uploadId, chunkIndex as number, dataBase64);
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to store audio chunk.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/upload-voice-complete', requirePublisher, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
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

      if (
        !uploadId || !/^up-[a-zA-Z0-9-]{8,80}$/.test(uploadId) ||
        !Number.isInteger(totalChunks) || (totalChunks as number) < 1 ||
        (totalChunks as number) > MAX_UPLOAD_CHUNKS || !fileName
      ) {
        res.status(400).json({ error: 'Invalid upload details. Please restart the upload.' });
        return;
      }
      const buffer = await assembleVoiceChunks(uploadId, totalChunks as number);
      const ext = validateAudioUpload(fileName, mimeType || '', buffer);
      const uploadRateKey = `voice-upload:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(uploadRateKey, 5, 60 * 60 * 1000)) {
        res.status(429).json({ error: 'Hourly upload limit reached (5 uploads). Please try again later.' });
        return;
      }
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

  app.post('/api/tts', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const rateKey = `tts:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(rateKey, 5, 60 * 60 * 1000)) {
        res.status(429).json({
          error: 'Hourly AI narration quota reached (5/hr). Please upload an audio recording or try again shortly.',
        });
        return;
      }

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

  app.post('/api/stories', requirePublisher, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const storyRateKey = `stories:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(storyRateKey, 10, 60 * 60 * 1000)) {
        res.status(429).json({ error: 'Hourly story publishing limit reached (10 per hour).' });
        return;
      }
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

      if (!incoming.title || !incoming.title.trim()) {
        res.status(400).json({ error: 'Story title is required.' });
        return;
      }

      if (!incoming.chapters || incoming.chapters.length === 0) {
        res.status(400).json({ error: 'At least one story chapter is required.' });
        return;
      }
      if (incoming.chapters.length > 30) {
        res.status(400).json({ error: 'Stories may contain at most 30 chapters.' });
        return;
      }
      if (incoming.title.trim().length > 120) {
        res.status(400).json({ error: 'Story titles must be 120 characters or fewer.' });
        return;
      }
      const totalStoryChars = incoming.chapters.reduce(
        (total, chapter) => total + (typeof chapter.text === 'string' ? chapter.text.length : 0),
        0
      );
      if (totalStoryChars > 100_000) {
        res.status(400).json({ error: 'Story text exceeds the 100,000 character limit.' });
        return;
      }
      const existingStories = await listStories();
      if (!incoming.id && existingStories.length >= 100) {
        res.status(429).json({ error: 'The library has reached its 100 custom-story limit.' });
        return;
      }

      let resolvedCoverUrl =
        incoming.coverImageUrl ||
        '/src/assets/images/scene_1_courtyard_garden_1795078342910.jpg';

      if (incoming.coverUpload?.dataBase64) {
        const imgBuffer = decodeBase64Payload(incoming.coverUpload.dataBase64);
        if (imgBuffer.length > MAX_COVER_BYTES) {
          res.status(413).json({
            error: 'Cover image exceeds the 2.5 MB limit. Please upload a smaller image.',
          });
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
        title: incoming.title.trim().slice(0, 120),
        subtitle:
          incoming.subtitle?.trim() ||
          `Shared by ${incoming.authorName?.trim() || req.user?.name || 'Community Storyteller'}`,
        authorName:
          incoming.authorName?.trim() ||
          req.user?.name ||
          'Community Storyteller',
        authorEmail: req.user?.email,
        ageRange: incoming.ageRange?.trim() || 'Ages 4–9',
        description:
          incoming.description?.trim().slice(0, 500) ||
          formattedChapters[0]?.paragraphs[0]?.text.slice(0, 160) ||
          'A gentle children’s bedtime story.',
        coverImage: resolvedCoverUrl,
        tags:
          incoming.tags && incoming.tags.length > 0
            ? incoming.tags.slice(0, 8)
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

  app.delete('/api/stories/:id', requireAuth, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const existing = await getStoryById(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Story not found.' });
        return;
      }
      const isAuthor = Boolean(
        req.user?.email &&
          existing.authorEmail &&
          existing.authorEmail.toLowerCase() === req.user.email.toLowerCase()
      );
      if (!req.user?.isAdmin && !isAuthor) {
        res.status(403).json({
          error: 'Forbidden: Only the story author or an administrator can delete this story.',
        });
        return;
      }

      await removeStory(req.params.id);
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete story.';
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

  app.post('/api/comments', requireAuth, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const commentRateKey = `comments:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(commentRateKey, 20, 60 * 60 * 1000)) {
        res.status(429).json({ error: 'Hourly discussion limit reached (20 comments or replies).' });
        return;
      }
      const { storyId, parentId, body } = req.body as {
        storyId?: string;
        parentId?: number;
        body?: string;
      };
      const cleanStoryId = (storyId || '').trim().slice(0, 120);
      const userDefaultName = req.user?.name || req.user?.email?.split('@')[0] || 'Reader';
      const cleanName = userDefaultName.trim().slice(0, 40);
      const cleanBody = (body || '').trim().slice(0, 400);
      const cleanParentId = parentId === undefined || parentId === null ? undefined : Number(parentId);

      if (!cleanStoryId) {
        res.status(400).json({ error: 'storyId is required.' });
        return;
      }
      if (cleanName.length < 2) {
        res
          .status(400)
          .json({ error: 'Please add your name (at least 2 characters).' });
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
          res.status(400).json({ error: 'Replies must be attached to an existing top-level comment.' });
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
      res.status(201).json({ comment: {
        id: comment.id,
        storyId: comment.storyId,
        displayName: comment.displayName,
        body: comment.body,
        createdAt: comment.createdAt,
        parentId: comment.parentId,
        isMine: true,
      } });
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

  // ---------- Community Wisdom & Pinned Daily Hadith ----------

  app.get('/api/wisdom', async (_req, res) => {
    try {
      const [items, pinnedHadithId] = await Promise.all([
        listWisdomItems(),
        getAppSetting(PINNED_HADITH_SETTING_KEY, DEFAULT_PINNED_HADITH_ID),
      ]);
      res.json({
        items: items.map(({ authorUid: _authorUid, authorEmail: _authorEmail, ...item }) => item),
        pinnedHadithId,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load wisdom library.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/wisdom', requireAuth, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const rateKey = `wisdom:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(rateKey, 20, 60 * 60 * 1000)) {
        res.status(429).json({
          error: 'Contribution limit reached for this hour. Please try again later.',
        });
        return;
      }

      const { type, category, arabic, translation, source, reflection, showInGarden } =
        req.body as {
          type?: 'ayat' | 'hadith';
          category?: string;
          arabic?: string;
          translation?: string;
          source?: string;
          reflection?: string;
          showInGarden?: boolean;
        };

      const cleanTranslation = (translation || '').trim().slice(0, 800);
      const cleanSource = (source || '').trim().slice(0, 160);
      const cleanArabic = (arabic || '').trim().slice(0, 800);
      const cleanReflection = (reflection || '').trim().slice(0, 400);

      if (cleanTranslation.length < 4 || cleanSource.length < 2) {
        res.status(400).json({
          error: 'Please enter both the English translation and citation source.',
        });
        return;
      }

      if (type !== 'ayat' && type !== 'hadith') {
        res.status(400).json({ error: 'Choose either a Quranic ayat or a Hadith.' });
        return;
      }
      const validCategories = new Set([
        'Kindness', 'Charity (Sadaqah)', 'Patience (Sabr)',
        'Gratitude (Shukr)', 'Character & Truth', 'Knowledge & Wisdom',
      ]);
      const cleanCategory = (category || 'Kindness').trim().slice(0, 60);
      if (!validCategories.has(cleanCategory)) {
        res.status(400).json({ error: 'Choose a valid wisdom category.' });
        return;
      }
      const existingItems = await listWisdomItems();
      if (existingItems.length >= 300 || existingItems.filter((item) => item.authorUid === req.user?.uid).length >= 50) {
        res.status(429).json({ error: 'The community wisdom posting limit has been reached.' });
        return;
      }
      const cleanType = type;
      const item: StoredWisdomItem = {
        id: `comm-wisdom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: cleanType,
        category: cleanCategory,
        arabic:
          cleanArabic ||
          (cleanType === 'ayat'
            ? 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
            : 'كُلُّ مَعْرُوفٍ صَدَقَةٌ'),
        translation: cleanTranslation,
        source: cleanSource,
        reflection:
          cleanReflection ||
          `Contributed by ${req.user?.name || req.user?.email || 'Community Member'}`,
        showInGarden: showInGarden !== undefined ? Boolean(showInGarden) : cleanType === 'hadith',
        authorName: req.user?.name || undefined,
        authorEmail: req.user?.email || undefined,
        authorUid: req.user?.uid,
        createdAt: new Date().toISOString(),
      };

      await saveWisdomItem(item);
      res.json({ item });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save wisdom contribution.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/wisdom/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const ok = await deleteWisdomItem(req.params.id);
      if (!ok) {
        res.status(404).json({ error: 'Wisdom item not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete wisdom item.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/wisdom/pin', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { hadithId } = req.body as { hadithId?: string };
      const cleanId = (hadithId || '').trim();
      if (!cleanId) {
        res.status(400).json({ error: 'hadithId is required.' });
        return;
      }
      await setAppSetting(PINNED_HADITH_SETTING_KEY, cleanId);
      res.json({ ok: true, pinnedHadithId: cleanId });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to pin Hadith.';
      res.status(500).json({ error: message });
    }
  });

  // ---------- Orders & Custom Commissions ----------

  const VALID_ORDER_STATUSES = new Set<OrderStatus>([
    'review',
    'quoted',
    'confirmed',
    'production',
    'dispatched',
    'delivered',
  ]);

  const VALID_ENQUIRY_TOPICS = new Set<EnquiryTopic>([
    'general',
    'partnership',
    'support',
  ]);

  const VALID_ENQUIRY_STATUSES = new Set<EnquiryStatus>([
    'open',
    'replied',
    'resolved',
  ]);

  app.post('/api/orders', optionalAuth, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const rateKey = `orders:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(rateKey, 15, 60 * 60 * 1000)) {
        res.status(429).json({
          error: 'Too many order submissions this hour. Please try again later.',
        });
        return;
      }

      const body = req.body as {
        website?: string;
        orderType?: 'product' | 'custom';
        customerName?: string;
        parentName?: string;
        childName?: string;
        phone?: string;
        customerEmail?: string;
        department?: string;
        productName?: string;
        storyTheme?: string;
        quantity?: number;
        personalizationDetails?: string;
        specialNotes?: string;
        deliveryAddress?: string;
        deliveryZone?: string;
        paymentMethod?: string;
        estimatedTotalBdt?: number;
        agreedTerms?: boolean;
        childImages?: StoredBookOrderImage[];
      };

      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        res.status(400).json({ error: 'Invalid order submission.' });
        return;
      }

      const cleanName = (body.customerName || body.parentName || '').trim().slice(0, 80);
      const cleanRecipient = (body.childName || body.productName || cleanName).trim().slice(0, 80);
      const cleanTheme = (body.productName || body.storyTheme || '').trim().slice(0, 160);
      const cleanNotes = (body.personalizationDetails || body.specialNotes || '').trim().slice(0, 1000);
      const cleanPhone = (body.phone || '').trim().slice(0, 40);
      const rawEmail = (body.customerEmail || req.user?.email || '').trim().slice(0, 120);
      const cleanEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : '';
      const cleanDept = (body.department || '').trim().slice(0, 80) || undefined;
      const cleanAddress = (body.deliveryAddress || '').trim().slice(0, 300) || undefined;
      const cleanZone = (body.deliveryZone || '').trim().slice(0, 60);
      const cleanPayment = (body.paymentMethod || '').trim().slice(0, 40) || undefined;
      const cleanOrderType: 'product' | 'custom' =
        body.orderType === 'product' ? 'product' : 'custom';
      const cleanQty = Number.isFinite(Number(body.quantity))
        ? Math.min(100, Math.max(1, Math.round(Number(body.quantity))))
        : 1;
      const cleanTotal = Number.isFinite(Number(body.estimatedTotalBdt))
        ? Math.max(0, Math.round(Number(body.estimatedTotalBdt)))
        : undefined;

      if (cleanName.length < 2 || cleanTheme.length < 2) {
        res.status(400).json({
          error: 'Customer name and selected product or custom idea are required.',
        });
        return;
      }

      if (body.agreedTerms === false) {
        res.status(400).json({
          error: 'Please review and agree to the order and revision terms before submitting.',
        });
        return;
      }

      if (!cleanPhone && !cleanEmail) {
        res.status(400).json({
          error: 'Please provide at least a phone / WhatsApp number or an email address.',
        });
        return;
      }

      const safeImages: StoredBookOrderImage[] = Array.isArray(body.childImages)
        ? body.childImages
            .slice(0, 2)
            .filter(
              (img) =>
                img &&
                typeof img.dataUrl === 'string' &&
                img.dataUrl.startsWith('data:image/') &&
                img.dataUrl.length <= 1_600_000
            )
            .map((img) => ({
              fileName: String(img.fileName || 'photo.jpg').slice(0, 80),
              mimeType: String(img.mimeType || 'image/jpeg').slice(0, 40),
              dataUrl: img.dataUrl,
            }))
        : [];

      const dateTag = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      const orderId = `KLP-${dateTag}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      const fullDeliveryAddress = [cleanAddress, cleanZone].filter(Boolean).join(' · ') || undefined;

      const order = {
        id: orderId,
        orderType: cleanOrderType,
        status: 'review' as OrderStatus,
        parentName: cleanName,
        childName: cleanRecipient,
        storyTheme: cleanTheme,
        specialNotes: cleanNotes,
        customerEmail: cleanEmail || 'phone-only-customer',
        phone: cleanPhone || undefined,
        department: cleanDept,
        quantity: cleanQty,
        deliveryAddress: fullDeliveryAddress,
        paymentMethod: cleanPayment,
        estimatedTotalBdt: cleanTotal,
        childImages: safeImages,
        createdAt: new Date().toISOString(),
      };

      await createBookOrder(order);

      const teamNotification = await sendNotificationEmail({
        to: KOLPONA_ROUTING_EMAILS.orders,
        replyTo: cleanEmail || undefined,
        subject: `[Kolpona Order ${order.id}] ${cleanOrderType === 'product' ? 'Product Order' : 'Custom Request'} — ${cleanTheme}`,
        text: [
          `Order ID: ${order.id}`,
          `Type: ${cleanOrderType}`,
          `Customer: ${cleanName}`,
          cleanPhone ? `Phone/WhatsApp: ${cleanPhone}` : '',
          cleanEmail ? `Email: ${cleanEmail}` : '',
          cleanDept ? `Category: ${cleanDept}` : '',
          `Item / Concept: ${cleanTheme}`,
          `Quantity: ${cleanQty}`,
          cleanTotal != null ? `Estimated Total: ৳${cleanTotal}` : '',
          cleanPayment ? `Preferred Payment: ${cleanPayment}` : '',
          fullDeliveryAddress ? `Delivery: ${fullDeliveryAddress}` : '',
          cleanNotes ? `Details:\n${cleanNotes}` : '',
          `Reference images attached: ${safeImages.length}`,
        ]
          .filter(Boolean)
          .join('\n'),
      });

      if (cleanEmail) {
        void sendNotificationEmail({
          to: cleanEmail,
          replyTo: KOLPONA_ROUTING_EMAILS.orders,
          subject: `We received your Kolpona order (${order.id})`,
          text: [
            `Dear ${cleanName},`,
            '',
            `Thank you for your order with Kolpona (${order.id}).`,
            `Item / Request: ${cleanTheme} (Qty: ${cleanQty})`,
            cleanTotal != null ? `Estimated Total: ৳${cleanTotal}` : 'Status: Under studio review for quotation',
            '',
            `Our team will confirm details shortly via ${cleanPhone || cleanEmail}. For updates, reply to ${KOLPONA_ROUTING_EMAILS.orders}.`,
            '',
            'Warmly,',
            'Kolpona Studio · kolpona.swordhall.tech',
          ].join('\n'),
        });
      }

      await updateBookOrderNotification(order.id, teamNotification);
      res.status(201).json({
        order: { ...order, notificationStatus: teamNotification },
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to submit order.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/orders', requireOwnerOrAdmin, async (_req: AuthenticatedRequest, res) => {
    try {
      const orders = await listBookOrders();
      res.json({ orders });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load orders.';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/orders/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { status, adminNotes } = req.body as {
        status?: OrderStatus;
        adminNotes?: string;
      };
      if (!status || !VALID_ORDER_STATUSES.has(status)) {
        res.status(400).json({ error: 'Choose a valid order status stage.' });
        return;
      }
      const cleanAdminNotes =
        typeof adminNotes === 'string' ? adminNotes.trim().slice(0, 1000) : undefined;
      const updated = await updateBookOrderStatus(req.params.id, status, cleanAdminNotes);
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      if (updated.customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updated.customerEmail)) {
        void sendNotificationEmail({
          to: updated.customerEmail,
          replyTo: KOLPONA_ROUTING_EMAILS.orders,
          subject: `Update on your Kolpona order (${updated.id}): ${status.toUpperCase()}`,
          text: [
            `Dear ${updated.parentName},`,
            '',
            `Your order status for "${updated.storyTheme}" (${updated.id}) has been updated to: ${status.toUpperCase()}`,
            cleanAdminNotes ? `Studio Notes: ${cleanAdminNotes}` : '',
            '',
            'Thank you for choosing Kolpona Studio.',
            'https://kolpona.swordhall.tech',
          ].filter(Boolean).join('\n'),
        });
      }

      res.json({ order: updated });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to update order status.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/orders/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const ok = await deleteBookOrder(req.params.id);
      if (!ok) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete order.';
      res.status(500).json({ error: message });
    }
  });

  // ---------- Customer Enquiries & Routing ----------

  app.post('/api/enquiries', optionalAuth, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const rateKey = `enquiries:${req.user?.uid || req.ip}`;
      if (!checkRateLimit(rateKey, 12, 60 * 60 * 1000)) {
        res.status(429).json({
          error: 'Too many messages sent this hour. Please try again later.',
        });
        return;
      }

      const body = req.body as {
        website?: string;
        topic?: EnquiryTopic;
        name?: string;
        email?: string;
        phone?: string;
        orderRef?: string;
        subject?: string;
        message?: string;
      };

      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        res.status(400).json({ error: 'Invalid submission.' });
        return;
      }

      const topic: EnquiryTopic =
        body.topic && VALID_ENQUIRY_TOPICS.has(body.topic) ? body.topic : 'general';
      const cleanName = (body.name || '').trim().slice(0, 80);
      const cleanEmail = (body.email || req.user?.email || '').trim().slice(0, 120);
      const cleanPhone = (body.phone || '').trim().slice(0, 40) || undefined;
      const cleanOrderRef = (body.orderRef || '').trim().slice(0, 60) || undefined;
      const cleanSubject = (body.subject || '').trim().slice(0, 140);
      const cleanMessage = (body.message || '').trim().slice(0, 2000);

      if (cleanName.length < 2) {
        res.status(400).json({ error: 'Please enter your name.' });
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        res.status(400).json({ error: 'Please enter a valid email address so we can reply.' });
        return;
      }
      if (cleanSubject.length < 2 || cleanMessage.length < 6) {
        res.status(400).json({ error: 'Please enter a subject and message.' });
        return;
      }

      const routedEmail = KOLPONA_ROUTING_EMAILS[topic];
      const dateTag = new Date().toISOString().slice(2, 10).replace(/-/g, '');
      const enquiryId = `ENQ-${dateTag}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      const enquiry = {
        id: enquiryId,
        topic,
        routedEmail,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        orderRef: cleanOrderRef,
        subject: cleanSubject,
        message: cleanMessage,
        status: 'open' as EnquiryStatus,
        createdAt: new Date().toISOString(),
      };

      await createEnquiry(enquiry);

      const notif = await sendNotificationEmail({
        to: routedEmail,
        replyTo: cleanEmail,
        subject: `[Kolpona ${topic.toUpperCase()} ${enquiry.id}] ${cleanSubject}`,
        text: [
          `Enquiry ID: ${enquiry.id}`,
          `Routed Inbox: ${routedEmail}`,
          `From: ${cleanName} <${cleanEmail}>`,
          cleanPhone ? `Phone/WhatsApp: ${cleanPhone}` : '',
          cleanOrderRef ? `Order Reference: ${cleanOrderRef}` : '',
          '',
          cleanMessage,
        ]
          .filter(Boolean)
          .join('\n'),
      });

      await updateEnquiryNotification(enquiry.id, notif);
      res.status(201).json({
        enquiry: { ...enquiry, notificationStatus: notif },
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to submit enquiry.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/enquiries', requireOwnerOrAdmin, async (_req: AuthenticatedRequest, res) => {
    try {
      res.json({ enquiries: await listEnquiries() });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load enquiries.' });
    }
  });

  app.patch('/api/enquiries/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { status } = req.body as { status?: EnquiryStatus };
      if (!status || !VALID_ENQUIRY_STATUSES.has(status)) {
        res.status(400).json({ error: 'Choose a valid enquiry status.' });
        return;
      }
      const updated = await updateEnquiryStatus(req.params.id, status);
      if (!updated) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ enquiry: updated });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to update enquiry.' });
    }
  });

  app.delete('/api/enquiries/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const ok = await deleteEnquiry(req.params.id);
      if (!ok) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to delete enquiry.' });
    }
  });

  app.get('/api/admin/overview', requireOwnerOrAdmin, async (_req: AuthenticatedRequest, res) => {
    try {
      const [_stories, wisdom, comments, _voices, orders, enquiries, stats] = await Promise.all([
        listStories(), listWisdomItems(), listAllStoryComments(), listVoices(), listBookOrders(), listEnquiries(), getStorageStats(),
      ]);
      res.json({
        counts: {
          stories: stats.storiesCount,
          wisdomPosts: stats.wisdomCount,
          comments: stats.commentsCount,
          voices: stats.voicesCount,
          orders: stats.ordersCount,
          enquiries: stats.enquiriesCount,
        },
        stats,
        recentWisdom: wisdom.slice(0, 50).map(({ authorUid: _authorUid, ...item }) => item),
        recentComments: comments.slice(0, 100).map(({ authorUid: _authorUid, authorEmail: _authorEmail, ...comment }) => comment),
        recentOrders: orders.slice(0, 80),
        recentEnquiries: enquiries.slice(0, 80),
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load admin overview.' });
    }
  });

  app.get('/api/admin/comments', requireOwnerOrAdmin, async (_req: AuthenticatedRequest, res) => {
    try {
      res.json({ comments: await listAllStoryComments() });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load comments.' });
    }
  });

  app.delete('/api/admin/comments/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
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

  app.delete('/api/admin/wisdom/:id', requireOwnerOrAdmin, requirePersistentStorage, async (req, res) => {
    try {
      const ok = await deleteWisdomItem(req.params.id);
      if (!ok) {
        res.status(404).json({ error: 'Community post not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to remove community post.' });
    }
  });

  // ---------- Admin Management & Authoritative Stats ----------

  app.get('/api/admin/stats', requireOwnerOrAdmin, async (_req: AuthenticatedRequest, res) => {
    try {
      const stats = await getStorageStats();
      res.json({ stats });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load storage stats.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/admin/members', requireOwnerOrAdmin, async (_req: AuthenticatedRequest, res) => {
    try {
      const members = await getAllowedMembers();
      res.json({ owner: OWNER_EMAIL, members });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load allowed members.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/admin/members', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { email } = req.body as { email?: string };
      const clean = (email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || clean === OWNER_EMAIL.toLowerCase()) {
        res.status(400).json({ error: 'Enter a valid email address other than the owner account.' });
        return;
      }
      const currentMembers = await getAllowedMembers();
      if (currentMembers.some((member) => member.toLowerCase() === clean)) {
        res.status(409).json({ error: 'This publisher is already accepted.' });
        return;
      }
      if (currentMembers.filter((member) => member.toLowerCase() !== OWNER_EMAIL.toLowerCase()).length >= 10) {
        res.status(429).json({ error: 'A maximum of 10 additional accepted publishers is allowed.' });
        return;
      }
      const members = await addAllowedMember(clean);
      res.json({ ok: true, email: clean, members });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to add member.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/admin/members', requireOwnerOrAdmin, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { email } = req.body as { email?: string };
      const clean = (email || '').trim().toLowerCase();
      if (!clean) {
        res.status(400).json({ error: 'A valid email address is required.' });
        return;
      }
      const members = await removeAllowedMember(clean);
      res.json({ ok: true, email: clean, members });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to remove member.';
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
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load reactions.' });
    }
  });

  app.post('/api/reactions', requireAuth, requirePersistentStorage, async (req: AuthenticatedRequest, res) => {
    try {
      const { postId, reaction } = req.body as { postId?: string; reaction?: string | null };
      const cleanPostId = (postId || '').trim().slice(0, 120);
      const allowed = new Set(['like', 'love', 'insightful']);
      if (!cleanPostId || (reaction !== null && !allowed.has(reaction || ''))) {
        res.status(400).json({ error: 'Choose a valid post and reaction.' });
        return;
      }
      const summary = await setPostReaction(
        cleanPostId,
        req.user!.uid,
        (reaction || null) as PostReactionKind | null
      );
      res.json({ summary });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to save reaction.' });
    }
  });

  return app;
}
