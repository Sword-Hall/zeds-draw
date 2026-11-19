import dotenv from 'dotenv';
import express from 'express';
import path from 'path';

dotenv.config({ path: ['.env.local', '.env'], quiet: true });
import { GoogleGenAI } from '@google/genai';
import {
  assembleVoiceChunks,
  createStoryComment,
  deleteStoryComment,
  deleteVoiceRecord,
  getAudioBinary,
  getCoverAsset,
  getMimeTypeForFilename,
  isNeonEnabled,
  listAttachments,
  listStories,
  listStoryComments,
  listVoices,
  removeStory,
  saveCoverAsset,
  saveStory,
  saveVoiceChunk,
  saveVoiceRecord,
  setStoryAttachment,
  type StoredVoiceRecord,
} from './storage.ts';
import {
  type AuthenticatedRequest,
  requireAuth,
  requireOwnerOrAdmin,
  optionalAuth,
  addAllowedMember,
  removeAllowedMember,
  getAllowedMembers,
  OWNER_EMAIL,
} from './middleware/auth.ts';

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
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      storage: isNeonEnabled() ? 'neon' : 'local',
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

  app.post('/api/attachments', requireAuth, async (req: AuthenticatedRequest, res) => {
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
  app.post('/api/upload-voice', requireAuth, async (req: AuthenticatedRequest, res) => {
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

      const cleanBase64 = dataBase64.includes(',')
        ? dataBase64.split(',')[1]
        : dataBase64;
      const buffer = Buffer.from(cleanBase64, 'base64');

      if (buffer.length === 0) {
        res.status(400).json({ error: 'Uploaded audio file is empty.' });
        return;
      }

      const ext = sanitizeExtension(fileName, mimeType || '');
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
  app.post('/api/upload-voice-chunk', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { uploadId, chunkIndex, dataBase64 } = req.body as {
        uploadId?: string;
        chunkIndex?: number;
        dataBase64?: string;
      };
      if (!uploadId || chunkIndex === undefined || !dataBase64) {
        res.status(400).json({
          error: 'uploadId, chunkIndex, and dataBase64 are required.',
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

  app.post('/api/upload-voice-complete', requireAuth, async (req: AuthenticatedRequest, res) => {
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

      if (!uploadId || !totalChunks || !fileName) {
        res.status(400).json({
          error: 'uploadId, totalChunks, and fileName are required.',
        });
        return;
      }

      const buffer = await assembleVoiceChunks(uploadId, totalChunks);
      const ext = sanitizeExtension(fileName, mimeType || '');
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

  app.post('/api/tts', requireAuth, async (req: AuthenticatedRequest, res) => {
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

  app.delete('/api/voices/:id', requireOwnerOrAdmin, async (req: AuthenticatedRequest, res) => {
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

  app.post('/api/stories', requireAuth, async (req: AuthenticatedRequest, res) => {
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

      if (!incoming.title || !incoming.title.trim()) {
        res.status(400).json({ error: 'Story title is required.' });
        return;
      }

      if (!incoming.chapters || incoming.chapters.length === 0) {
        res
          .status(400)
          .json({ error: 'At least one story chapter is required.' });
        return;
      }

      let resolvedCoverUrl =
        incoming.coverImageUrl ||
        '/src/assets/images/scene_1_courtyard_garden_1795078342910.jpg';

      if (incoming.coverUpload?.dataBase64) {
        const cleanBase64 = incoming.coverUpload.dataBase64.includes(',')
          ? incoming.coverUpload.dataBase64.split(',')[1]
          : incoming.coverUpload.dataBase64;
        const imgBuffer = Buffer.from(cleanBase64, 'base64');
        const ext = sanitizeImageExt(
          incoming.coverUpload.fileName,
          incoming.coverUpload.mimeType
        );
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

  app.delete('/api/stories/:id', requireOwnerOrAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      await removeStory(req.params.id);
      res.json({ ok: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete story.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/comments', async (req, res) => {
    try {
      const storyId = String(req.query.storyId || '').trim();
      if (!storyId) {
        res.status(400).json({ error: 'storyId query parameter is required.' });
        return;
      }
      const comments = await listStoryComments(storyId);
      res.json({ comments });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load kind notes.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/comments', async (req, res) => {
    try {
      const { storyId, displayName, body } = req.body as {
        storyId?: string;
        displayName?: string;
        body?: string;
      };
      const cleanStoryId = (storyId || '').trim();
      const cleanName = (displayName || '').trim().slice(0, 40);
      const cleanBody = (body || '').trim().slice(0, 400);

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
        res
          .status(400)
          .json({ error: 'Please write a short kind note (at least 2 characters).' });
        return;
      }

      const comment = await createStoryComment(
        cleanStoryId,
        cleanName,
        cleanBody
      );
      res.json({ comment });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save kind note.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/comments/:id', requireOwnerOrAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        res.status(400).json({ error: 'Invalid comment ID.' });
        return;
      }
      const ok = await deleteStoryComment(id);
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
  app.get('/api/admin/members', requireOwnerOrAdmin, (_req: AuthenticatedRequest, res) => {
    res.json({ owner: OWNER_EMAIL, members: getAllowedMembers() });
  });

  app.post('/api/admin/members', requireOwnerOrAdmin, (req: AuthenticatedRequest, res) => {
    const { email } = req.body as { email?: string };
    if (!email || !email.trim()) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }
    addAllowedMember(email);
    res.json({ ok: true, email: email.trim().toLowerCase() });
  });

  app.delete('/api/admin/members', requireOwnerOrAdmin, (req: AuthenticatedRequest, res) => {
    const { email } = req.body as { email?: string };
    if (!email || !email.trim()) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }
    removeAllowedMember(email);
    res.json({ ok: true, email: email.trim().toLowerCase() });
  });

  return app;
}
