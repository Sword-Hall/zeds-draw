import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { neon } from '@neondatabase/serverless';
import { parseEnv } from '@neon/env';
import neonConfig from '../neon.ts';

dotenv.config({ path: ['.env.local', '.env'], quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const AUDIO_DIR = path.join(DATA_DIR, 'audio');
const COVERS_DIR = path.join(DATA_DIR, 'covers');
const STORIES_FILE = path.join(DATA_DIR, 'stories.json');
const VOICES_FILE = path.join(DATA_DIR, 'voices.json');
const ATTACHMENTS_FILE = path.join(DATA_DIR, 'attachments.json');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');
const WISDOM_POSTS_FILE = path.join(DATA_DIR, 'wisdom_posts.json');
const ACCEPTED_MEMBERS_FILE = path.join(DATA_DIR, 'accepted_members.json');
const REACTIONS_FILE = path.join(DATA_DIR, 'reactions.json');

export interface StoryCommentRecord {
  id: number;
  storyId: string;
  displayName: string;
  body: string;
  createdAt: string;
  parentId?: number;
  authorUid?: string;
  authorEmail?: string;
}

export interface WisdomPostRecord {
  id: string;
  type: 'ayat' | 'hadith';
  category: string;
  arabic: string;
  translation: string;
  source: string;
  reflection: string;
  authorName: string;
  authorUid: string;
  createdAt: string;
}

export type PostReactionKind = 'like' | 'love' | 'insightful';

export interface PostReactionRecord {
  postId: string;
  userUid: string;
  reaction: PostReactionKind;
  createdAt: string;
}

export interface PostReactionSummary {
  counts: Record<PostReactionKind, number>;
  mine: PostReactionKind | null;
}

export interface StoredVoiceRecord {
  id: string;
  label: string;
  narratorName: string;
  source: 'uploaded' | 'gemini-tts';
  voiceName?: string;
  stylePrompt?: string;
  fileName: string;
  url: string;
  mimeType: string;
  fileSize: number;
  notes?: string;
  createdAt: string;
}

export interface StoryAudioAttachment {
  storyId: string;
  fullStoryVoiceId?: string;
  chapterVoiceIds: Record<string, string>;
}

export interface StoredStoryRecord {
  id: string;
  title: string;
  subtitle: string;
  authorName: string;
  ageRange: string;
  description: string;
  coverImage: string;
  tags: string[];
  chapters: unknown[];
  createdAt: string;
  isBuiltIn?: boolean;
}

export function isNeonEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
}

function getSql() {
  const { postgres } = parseEnv(neonConfig, ['DATABASE_URL']);
  return neon(postgres.databaseUrl);
}

let schemaReadyPromise: Promise<void> | null = null;

export async function ensureNeonSchema(): Promise<void> {
  if (!isNeonEnabled()) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS stories (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          subtitle TEXT NOT NULL,
          author_name TEXT NOT NULL,
          age_range TEXT NOT NULL,
          description TEXT NOT NULL,
          cover_image TEXT NOT NULL,
          tags JSONB NOT NULL DEFAULT '[]'::jsonb,
          chapters JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS voices (
          id TEXT PRIMARY KEY,
          label TEXT NOT NULL,
          narrator_name TEXT NOT NULL,
          source TEXT NOT NULL,
          voice_name TEXT,
          style_prompt TEXT,
          file_name TEXT NOT NULL UNIQUE,
          mime_type TEXT NOT NULL,
          file_size INTEGER NOT NULL,
          notes TEXT,
          audio_base64 TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS voice_chunks (
          upload_id TEXT NOT NULL,
          chunk_index INTEGER NOT NULL,
          data_base64 TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (upload_id, chunk_index)
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS story_attachments (
          story_id TEXT PRIMARY KEY,
          full_story_voice_id TEXT,
          chapter_voice_ids JSONB NOT NULL DEFAULT '{}'::jsonb,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS covers (
          file_name TEXT PRIMARY KEY,
          mime_type TEXT NOT NULL,
          image_base64 TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS story_comments (
          id SERIAL PRIMARY KEY,
          story_id TEXT NOT NULL,
          display_name TEXT NOT NULL,
          body TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE story_comments ADD COLUMN IF NOT EXISTS parent_id INTEGER
      `;
      await sql`
        ALTER TABLE story_comments ADD COLUMN IF NOT EXISTS author_uid TEXT
      `;
      await sql`
        ALTER TABLE story_comments ADD COLUMN IF NOT EXISTS author_email TEXT
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS story_comments_story_idx
        ON story_comments (story_id, created_at)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS story_comments_parent_idx
        ON story_comments (story_id, parent_id, created_at)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS wisdom_posts (
          id TEXT PRIMARY KEY,
          post_type TEXT NOT NULL,
          category TEXT NOT NULL,
          arabic TEXT NOT NULL,
          translation TEXT NOT NULL,
          source TEXT NOT NULL,
          reflection TEXT NOT NULL DEFAULT '',
          author_name TEXT NOT NULL,
          author_uid TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS accepted_members (
          email TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS post_reactions (
          post_id TEXT NOT NULL,
          user_uid TEXT NOT NULL,
          reaction TEXT NOT NULL CHECK (reaction IN ('like', 'love', 'insightful')),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (post_id, user_uid)
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS post_reactions_post_idx ON post_reactions (post_id)
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

function ensureLocalDirs() {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  fs.mkdirSync(COVERS_DIR, { recursive: true });
}

function readLocalJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(filePath: string, data: T): void {
  ensureLocalDirs();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ---------- Accepted members ----------

export async function getAcceptedMemberEmails(): Promise<string[]> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`SELECT email FROM accepted_members ORDER BY email LIMIT 10`;
    return rows.map((row) => String(row.email).toLowerCase());
  }
  return readLocalJson<string[]>(ACCEPTED_MEMBERS_FILE, []);
}

export async function addAcceptedMemberEmail(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    await sql`INSERT INTO accepted_members (email) VALUES (${normalized}) ON CONFLICT (email) DO NOTHING`;
    return;
  }
  const members = readLocalJson<string[]>(ACCEPTED_MEMBERS_FILE, []);
  if (!members.includes(normalized)) {
    members.push(normalized);
    writeLocalJson(ACCEPTED_MEMBERS_FILE, members.slice(0, 10));
  }
}

export async function removeAcceptedMemberEmail(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    await sql`DELETE FROM accepted_members WHERE email = ${normalized}`;
    return;
  }
  const members = readLocalJson<string[]>(ACCEPTED_MEMBERS_FILE, []);
  writeLocalJson(ACCEPTED_MEMBERS_FILE, members.filter((member) => member !== normalized));
}

export async function listWisdomPosts(): Promise<WisdomPostRecord[]> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, post_type, category, arabic, translation, source, reflection,
             author_name, author_uid, created_at
      FROM wisdom_posts
      ORDER BY created_at DESC, id DESC
      LIMIT 500
    `;
    return rows.map((row) => ({
      id: String(row.id),
      type: String(row.post_type) as WisdomPostRecord['type'],
      category: String(row.category),
      arabic: String(row.arabic),
      translation: String(row.translation),
      source: String(row.source),
      reflection: String(row.reflection || ''),
      authorName: String(row.author_name),
      authorUid: String(row.author_uid),
      createdAt: new Date(String(row.created_at)).toISOString(),
    }));
  }
  return readLocalJson<WisdomPostRecord[]>(WISDOM_POSTS_FILE, [])
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 500);
}

export async function createWisdomPost(post: WisdomPostRecord): Promise<WisdomPostRecord> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO wisdom_posts
        (id, post_type, category, arabic, translation, source, reflection, author_name, author_uid, created_at)
      VALUES
        (${post.id}, ${post.type}, ${post.category}, ${post.arabic}, ${post.translation},
         ${post.source}, ${post.reflection}, ${post.authorName}, ${post.authorUid}, ${post.createdAt})
      RETURNING id, post_type, category, arabic, translation, source, reflection,
                author_name, author_uid, created_at
    `;
    const row = rows[0];
    return {
      id: String(row.id),
      type: String(row.post_type) as WisdomPostRecord['type'],
      category: String(row.category),
      arabic: String(row.arabic),
      translation: String(row.translation),
      source: String(row.source),
      reflection: String(row.reflection || ''),
      authorName: String(row.author_name),
      authorUid: String(row.author_uid),
      createdAt: new Date(String(row.created_at)).toISOString(),
    };
  }
  const all = readLocalJson<WisdomPostRecord[]>(WISDOM_POSTS_FILE, []);
  all.unshift(post);
  writeLocalJson(WISDOM_POSTS_FILE, all.slice(0, 500));
  return post;
}

// ---------- Stories ----------

export async function listStories(): Promise<StoredStoryRecord[]> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, title, subtitle, author_name, age_range, description, cover_image, tags, chapters, created_at
      FROM stories
      ORDER BY created_at DESC
      LIMIT 200
    `;
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      subtitle: String(r.subtitle),
      authorName: String(r.author_name),
      ageRange: String(r.age_range),
      description: String(r.description),
      coverImage: String(r.cover_image),
      tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
      chapters: Array.isArray(r.chapters) ? (r.chapters as unknown[]) : [],
      createdAt: new Date(String(r.created_at)).toISOString(),
      isBuiltIn: false,
    }));
  }

  return readLocalJson<StoredStoryRecord[]>(STORIES_FILE, []);
}

export async function saveStory(story: StoredStoryRecord): Promise<void> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    await sql`
      INSERT INTO stories (id, title, subtitle, author_name, age_range, description, cover_image, tags, chapters, created_at)
      VALUES (
        ${story.id},
        ${story.title},
        ${story.subtitle},
        ${story.authorName},
        ${story.ageRange},
        ${story.description},
        ${story.coverImage},
        ${JSON.stringify(story.tags)}::jsonb,
        ${JSON.stringify(story.chapters)}::jsonb,
        ${story.createdAt}
      )
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        subtitle = EXCLUDED.subtitle,
        author_name = EXCLUDED.author_name,
        age_range = EXCLUDED.age_range,
        description = EXCLUDED.description,
        cover_image = EXCLUDED.cover_image,
        tags = EXCLUDED.tags,
        chapters = EXCLUDED.chapters
    `;
    return;
  }

  const stories = readLocalJson<StoredStoryRecord[]>(STORIES_FILE, []);
  const idx = stories.findIndex((s) => s.id === story.id);
  if (idx >= 0) {
    stories[idx] = story;
  } else {
    stories.unshift(story);
  }
  writeLocalJson(STORIES_FILE, stories);
}

export async function removeStory(id: string): Promise<void> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    await sql`DELETE FROM stories WHERE id = ${id}`;
    return;
  }

  const stories = readLocalJson<StoredStoryRecord[]>(STORIES_FILE, []);
  writeLocalJson(
    STORIES_FILE,
    stories.filter((s) => s.id !== id)
  );
}

// ---------- Covers ----------

export async function saveCoverAsset(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): Promise<void> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    await sql`
      INSERT INTO covers (file_name, mime_type, image_base64)
      VALUES (${fileName}, ${mimeType}, ${buffer.toString('base64')})
      ON CONFLICT (file_name) DO UPDATE SET
        mime_type = EXCLUDED.mime_type,
        image_base64 = EXCLUDED.image_base64
    `;
    return;
  }

  ensureLocalDirs();
  fs.writeFileSync(path.join(COVERS_DIR, fileName), buffer);
}

export async function getCoverAsset(
  fileName: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const safeName = path.basename(fileName);
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT mime_type, image_base64 FROM covers WHERE file_name = ${safeName} LIMIT 1
    `;
    if (rows.length === 0) return null;
    return {
      mimeType: String(rows[0].mime_type),
      buffer: Buffer.from(String(rows[0].image_base64), 'base64'),
    };
  }

  const filePath = path.join(COVERS_DIR, safeName);
  if (!fs.existsSync(filePath)) return null;
  return {
    mimeType: getMimeTypeForFilename(safeName),
    buffer: fs.readFileSync(filePath),
  };
}

// ---------- Voices & Chunked Uploads ----------

export async function listVoices(): Promise<StoredVoiceRecord[]> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, label, narrator_name, source, voice_name, style_prompt, file_name, mime_type, file_size, notes, created_at
      FROM voices
      ORDER BY created_at DESC
      LIMIT 200
    `;
    return rows.map((r) => ({
      id: String(r.id),
      label: String(r.label),
      narratorName: String(r.narrator_name),
      source: (r.source === 'gemini-tts' ? 'gemini-tts' : 'uploaded') as
        | 'uploaded'
        | 'gemini-tts',
      voiceName: r.voice_name ? String(r.voice_name) : undefined,
      stylePrompt: r.style_prompt ? String(r.style_prompt) : undefined,
      fileName: String(r.file_name),
      url: `/api/audio/${String(r.file_name)}`,
      mimeType: String(r.mime_type),
      fileSize: Number(r.file_size),
      notes: r.notes ? String(r.notes) : undefined,
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  return readLocalJson<StoredVoiceRecord[]>(VOICES_FILE, []);
}

export async function saveVoiceRecord(
  record: StoredVoiceRecord,
  audioBuffer: Buffer
): Promise<void> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    await sql`
      INSERT INTO voices (
        id, label, narrator_name, source, voice_name, style_prompt,
        file_name, mime_type, file_size, notes, audio_base64, created_at
      )
      VALUES (
        ${record.id},
        ${record.label},
        ${record.narratorName},
        ${record.source},
        ${record.voiceName ?? null},
        ${record.stylePrompt ?? null},
        ${record.fileName},
        ${record.mimeType},
        ${record.fileSize},
        ${record.notes ?? null},
        ${audioBuffer.toString('base64')},
        ${record.createdAt}
      )
    `;
    return;
  }

  ensureLocalDirs();
  fs.writeFileSync(path.join(AUDIO_DIR, record.fileName), audioBuffer);
  const existing = readLocalJson<StoredVoiceRecord[]>(VOICES_FILE, []);
  existing.unshift(record);
  writeLocalJson(VOICES_FILE, existing);
}

export async function saveVoiceChunk(
  uploadId: string,
  chunkIndex: number,
  dataBase64: string
): Promise<void> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    await sql`
      INSERT INTO voice_chunks (upload_id, chunk_index, data_base64)
      VALUES (${uploadId}, ${chunkIndex}, ${dataBase64})
      ON CONFLICT (upload_id, chunk_index) DO UPDATE SET
        data_base64 = EXCLUDED.data_base64
    `;
    return;
  }

  ensureLocalDirs();
  const chunkDir = path.join(DATA_DIR, 'chunks', path.basename(uploadId));
  fs.mkdirSync(chunkDir, { recursive: true });
  fs.writeFileSync(path.join(chunkDir, `${chunkIndex}.b64`), dataBase64, 'utf-8');
}

export async function assembleVoiceChunks(
  uploadId: string,
  totalChunks: number
): Promise<Buffer> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT chunk_index, data_base64
      FROM voice_chunks
      WHERE upload_id = ${uploadId}
      ORDER BY chunk_index ASC
    `;
    if (rows.length !== totalChunks) {
      throw new Error(
        `Missing audio chunks (${rows.length}/${totalChunks} received).`
      );
    }
    const combinedBase64 = rows.map((r) => String(r.data_base64)).join('');
    await sql`DELETE FROM voice_chunks WHERE upload_id = ${uploadId}`;
    return Buffer.from(combinedBase64, 'base64');
  }

  const chunkDir = path.join(DATA_DIR, 'chunks', path.basename(uploadId));
  const b64Parts: string[] = [];
  for (let i = 0; i < totalChunks; i++) {
    const chunkPath = path.join(chunkDir, `${i}.b64`);
    if (!fs.existsSync(chunkPath)) {
      throw new Error(`Missing audio chunk ${i + 1} of ${totalChunks}.`);
    }
    b64Parts.push(fs.readFileSync(chunkPath, 'utf-8'));
  }
  fs.rmSync(chunkDir, { recursive: true, force: true });
  return Buffer.from(b64Parts.join(''), 'base64');
}

export async function getAudioBinary(
  fileName: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const safeName = path.basename(fileName);

  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT mime_type, audio_base64 FROM voices WHERE file_name = ${safeName} LIMIT 1
    `;
    if (rows.length === 0) return null;
    return {
      mimeType: String(rows[0].mime_type),
      buffer: Buffer.from(String(rows[0].audio_base64), 'base64'),
    };
  }

  const filePath = path.join(AUDIO_DIR, safeName);
  if (!fs.existsSync(filePath)) return null;
  return {
    mimeType: getMimeTypeForFilename(safeName),
    buffer: fs.readFileSync(filePath),
  };
}

export async function deleteVoiceRecord(id: string): Promise<boolean> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const deleted = await sql`
      DELETE FROM voices WHERE id = ${id} RETURNING id
    `;
    if (deleted.length === 0) return false;

    const attachments = await listAttachments();
    for (const [storyId, att] of Object.entries(attachments)) {
      let changed = false;
      if (att.fullStoryVoiceId === id) {
        delete att.fullStoryVoiceId;
        changed = true;
      }
      for (const chKey of Object.keys(att.chapterVoiceIds || {})) {
        if (att.chapterVoiceIds[chKey] === id) {
          delete att.chapterVoiceIds[chKey];
          changed = true;
        }
      }
      if (changed) {
        await sql`
          INSERT INTO story_attachments (story_id, full_story_voice_id, chapter_voice_ids)
          VALUES (${storyId}, ${att.fullStoryVoiceId ?? null}, ${JSON.stringify(
          att.chapterVoiceIds
        )}::jsonb)
          ON CONFLICT (story_id) DO UPDATE SET
            full_story_voice_id = EXCLUDED.full_story_voice_id,
            chapter_voice_ids = EXCLUDED.chapter_voice_ids,
            updated_at = NOW()
        `;
      }
    }
    return true;
  }

  const voices = readLocalJson<StoredVoiceRecord[]>(VOICES_FILE, []);
  const target = voices.find((v) => v.id === id);
  if (!target) return false;

  writeLocalJson(
    VOICES_FILE,
    voices.filter((v) => v.id !== id)
  );

  const filePath = path.join(AUDIO_DIR, path.basename(target.fileName));
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  const attachments = readLocalJson<Record<string, StoryAudioAttachment>>(
    ATTACHMENTS_FILE,
    {}
  );
  for (const key of Object.keys(attachments)) {
    const entry = attachments[key];
    if (entry.fullStoryVoiceId === id) {
      delete entry.fullStoryVoiceId;
    }
    for (const chKey of Object.keys(entry.chapterVoiceIds)) {
      if (entry.chapterVoiceIds[chKey] === id) {
        delete entry.chapterVoiceIds[chKey];
      }
    }
  }
  writeLocalJson(ATTACHMENTS_FILE, attachments);
  return true;
}

// ---------- Attachments ----------

export async function listAttachments(): Promise<
  Record<string, StoryAudioAttachment>
> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT story_id, full_story_voice_id, chapter_voice_ids
      FROM story_attachments
      LIMIT 500
    `;
    const result: Record<string, StoryAudioAttachment> = {};
    for (const r of rows) {
      const storyId = String(r.story_id);
      result[storyId] = {
        storyId,
        fullStoryVoiceId: r.full_story_voice_id
          ? String(r.full_story_voice_id)
          : undefined,
        chapterVoiceIds:
          (r.chapter_voice_ids as Record<string, string>) ?? {},
      };
    }
    return result;
  }

  return readLocalJson<Record<string, StoryAudioAttachment>>(
    ATTACHMENTS_FILE,
    {}
  );
}

export async function setStoryAttachment(
  storyId: string,
  chapterId: string | undefined,
  voiceId: string | null | undefined
): Promise<StoryAudioAttachment> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT full_story_voice_id, chapter_voice_ids
      FROM story_attachments
      WHERE story_id = ${storyId}
      LIMIT 1
    `;
    const current: StoryAudioAttachment =
      rows.length > 0
        ? {
            storyId,
            fullStoryVoiceId: rows[0].full_story_voice_id
              ? String(rows[0].full_story_voice_id)
              : undefined,
            chapterVoiceIds:
              (rows[0].chapter_voice_ids as Record<string, string>) ?? {},
          }
        : { storyId, chapterVoiceIds: {} };

    if (chapterId) {
      if (voiceId) {
        current.chapterVoiceIds[chapterId] = voiceId;
      } else {
        delete current.chapterVoiceIds[chapterId];
      }
    } else {
      if (voiceId) {
        current.fullStoryVoiceId = voiceId;
      } else {
        delete current.fullStoryVoiceId;
      }
    }

    await sql`
      INSERT INTO story_attachments (story_id, full_story_voice_id, chapter_voice_ids, updated_at)
      VALUES (
        ${storyId},
        ${current.fullStoryVoiceId ?? null},
        ${JSON.stringify(current.chapterVoiceIds)}::jsonb,
        NOW()
      )
      ON CONFLICT (story_id) DO UPDATE SET
        full_story_voice_id = EXCLUDED.full_story_voice_id,
        chapter_voice_ids = EXCLUDED.chapter_voice_ids,
        updated_at = NOW()
    `;
    return current;
  }

  const attachments = readLocalJson<Record<string, StoryAudioAttachment>>(
    ATTACHMENTS_FILE,
    {}
  );
  const existing: StoryAudioAttachment = attachments[storyId] ?? {
    storyId,
    chapterVoiceIds: {},
  };

  if (chapterId) {
    if (voiceId) {
      existing.chapterVoiceIds[chapterId] = voiceId;
    } else {
      delete existing.chapterVoiceIds[chapterId];
    }
  } else {
    if (voiceId) {
      existing.fullStoryVoiceId = voiceId;
    } else {
      delete existing.fullStoryVoiceId;
    }
  }

  attachments[storyId] = existing;
  writeLocalJson(ATTACHMENTS_FILE, attachments);
  return existing;
}

// ---------- Kind Notes (Story Comments) ----------

export async function listStoryComments(
  storyId: string
): Promise<StoryCommentRecord[]> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, story_id, display_name, body, created_at, parent_id, author_uid, author_email
      FROM story_comments
      WHERE story_id = ${storyId}
      ORDER BY created_at DESC, id DESC
      LIMIT 100
    `;
    return rows.map((r) => ({
      id: Number(r.id),
      storyId: String(r.story_id),
      displayName: String(r.display_name),
      body: String(r.body),
      createdAt: new Date(String(r.created_at)).toISOString(),
      parentId: r.parent_id == null ? undefined : Number(r.parent_id),
      authorUid: r.author_uid == null ? undefined : String(r.author_uid),
      authorEmail: r.author_email == null ? undefined : String(r.author_email),
    }));
  }

  const all = readLocalJson<StoryCommentRecord[]>(COMMENTS_FILE, []);
  return all
    .filter((c) => c.storyId === storyId)
    .sort((a, b) => b.id - a.id)
    .slice(0, 100);
}

export async function createStoryComment(
  storyId: string,
  displayName: string,
  body: string,
  parentId?: number,
  authorUid?: string,
  authorEmail?: string
): Promise<StoryCommentRecord> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO story_comments (story_id, display_name, body, parent_id, author_uid, author_email)
      VALUES (${storyId}, ${displayName}, ${body}, ${parentId ?? null}, ${authorUid ?? null}, ${authorEmail ?? null})
      RETURNING id, story_id, display_name, body, created_at, parent_id, author_uid, author_email
    `;
    const r = rows[0];
    return {
      id: Number(r.id),
      storyId: String(r.story_id),
      displayName: String(r.display_name),
      body: String(r.body),
      createdAt: new Date(String(r.created_at)).toISOString(),
      parentId: r.parent_id == null ? undefined : Number(r.parent_id),
      authorUid: r.author_uid == null ? undefined : String(r.author_uid),
      authorEmail: r.author_email == null ? undefined : String(r.author_email),
    };
  }

  const all = readLocalJson<StoryCommentRecord[]>(COMMENTS_FILE, []);
  const nextId =
    all.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;
  const record: StoryCommentRecord = {
    id: nextId,
    storyId,
    displayName,
    body,
    createdAt: new Date().toISOString(),
    parentId,
    authorUid,
    authorEmail,
  };
  all.unshift(record);
  writeLocalJson(COMMENTS_FILE, all);
  return record;
}

export async function deleteStoryComment(
  id: number,
  userUid: string,
  isAdmin: boolean
): Promise<boolean> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      DELETE FROM story_comments
      WHERE id = ${id} AND (${isAdmin} OR author_uid = ${userUid})
      RETURNING id
    `;
    if (rows.length === 0) return false;
    await sql`DELETE FROM story_comments WHERE parent_id = ${id}`;
    return true;
  }

  const all = readLocalJson<StoryCommentRecord[]>(COMMENTS_FILE, []);
  const target = all.find((comment) => comment.id === id);
  if (!target || (!isAdmin && target.authorUid !== userUid)) return false;
  const next = all.filter((comment) => comment.id !== id && comment.parentId !== id);
  writeLocalJson(COMMENTS_FILE, next);
  return true;
}

export async function listAllStoryComments(): Promise<StoryCommentRecord[]> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, story_id, display_name, body, created_at, parent_id, author_uid, author_email
      FROM story_comments
      ORDER BY created_at DESC, id DESC
      LIMIT 500
    `;
    return rows.map((row) => ({
      id: Number(row.id),
      storyId: String(row.story_id),
      displayName: String(row.display_name),
      body: String(row.body),
      createdAt: new Date(String(row.created_at)).toISOString(),
      parentId: row.parent_id == null ? undefined : Number(row.parent_id),
      authorUid: row.author_uid == null ? undefined : String(row.author_uid),
      authorEmail: row.author_email == null ? undefined : String(row.author_email),
    }));
  }
  return readLocalJson<StoryCommentRecord[]>(COMMENTS_FILE, [])
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 500);
}

export async function deleteWisdomPost(id: string): Promise<boolean> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`DELETE FROM wisdom_posts WHERE id = ${id} RETURNING id`;
    if (!rows.length) return false;
    await sql`DELETE FROM story_comments WHERE story_id = ${id}`;
    await sql`DELETE FROM post_reactions WHERE post_id = ${id}`;
    return true;
  }
  const posts = readLocalJson<WisdomPostRecord[]>(WISDOM_POSTS_FILE, []);
  const next = posts.filter((post) => post.id !== id);
  if (next.length === posts.length) return false;
  writeLocalJson(WISDOM_POSTS_FILE, next);
  const comments = readLocalJson<StoryCommentRecord[]>(COMMENTS_FILE, []);
  writeLocalJson(COMMENTS_FILE, comments.filter((comment) => comment.storyId !== id));
  const reactions = readLocalJson<PostReactionRecord[]>(REACTIONS_FILE, []);
  writeLocalJson(REACTIONS_FILE, reactions.filter((reaction) => reaction.postId !== id));
  return true;
}

export async function getPostReactionSummary(
  postId: string,
  userUid: string
): Promise<PostReactionSummary> {
  const counts: Record<PostReactionKind, number> = { like: 0, love: 0, insightful: 0 };
  let mine: PostReactionKind | null = null;
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT reaction, COUNT(*)::int AS count
      FROM post_reactions WHERE post_id = ${postId}
      GROUP BY reaction
    `;
    for (const row of rows) {
      if (row.reaction === 'like' || row.reaction === 'love' || row.reaction === 'insightful') {
        counts[row.reaction] = Number(row.count);
      }
    }
    const mineRows = await sql`
      SELECT reaction FROM post_reactions WHERE post_id = ${postId} AND user_uid = ${userUid}
      LIMIT 1
    `;
    if (mineRows[0] && (mineRows[0].reaction === 'like' || mineRows[0].reaction === 'love' || mineRows[0].reaction === 'insightful')) {
      mine = mineRows[0].reaction;
    }
    return { counts, mine };
  }
  const reactions = readLocalJson<PostReactionRecord[]>(REACTIONS_FILE, []).filter((item) => item.postId === postId);
  for (const item of reactions) counts[item.reaction] += 1;
  mine = reactions.find((item) => item.userUid === userUid)?.reaction ?? null;
  return { counts, mine };
}

export async function setPostReaction(
  postId: string,
  userUid: string,
  reaction: PostReactionKind | null
): Promise<PostReactionSummary> {
  if (isNeonEnabled()) {
    await ensureNeonSchema();
    const sql = getSql();
    if (reaction === null) {
      await sql`DELETE FROM post_reactions WHERE post_id = ${postId} AND user_uid = ${userUid}`;
    } else {
      await sql`
        INSERT INTO post_reactions (post_id, user_uid, reaction)
        VALUES (${postId}, ${userUid}, ${reaction})
        ON CONFLICT (post_id, user_uid)
        DO UPDATE SET reaction = EXCLUDED.reaction, created_at = NOW()
      `;
    }
    return getPostReactionSummary(postId, userUid);
  }
  const all = readLocalJson<PostReactionRecord[]>(REACTIONS_FILE, []);
  const withoutMine = all.filter((item) => !(item.postId === postId && item.userUid === userUid));
  if (reaction) {
    withoutMine.push({ postId, userUid, reaction, createdAt: new Date().toISOString() });
  }
  writeLocalJson(REACTIONS_FILE, withoutMine);
  return getPostReactionSummary(postId, userUid);
}

export function getMimeTypeForFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.wav') return 'audio/wav';
  if (ext === '.mp3') return 'audio/mpeg';
  if (ext === '.m4a' || ext === '.mp4') return 'audio/mp4';
  if (ext === '.ogg') return 'audio/ogg';
  if (ext === '.aac') return 'audio/aac';
  if (ext === '.webm') return 'audio/webm';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
}
