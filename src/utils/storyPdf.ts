import type { StoryRecord } from '@/types/story';

const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;
const PDF_WIDTH = 595;
const PDF_HEIGHT = 842;
const FONT = 'Georgia, "Times New Roman", serif';
const UI_FONT = 'Arial, Helvetica, sans-serif';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function createCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not prepare the PDF pages.');
  ctx.fillStyle = '#FBF8F1';
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  return { canvas, ctx };
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 22);
  ctx.clip();
  ctx.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height
  );
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxY: number
): number {
  const lines = wrapText(ctx, text, maxWidth);
  for (const line of lines) {
    if (y > maxY) break;
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawFooter(ctx: CanvasRenderingContext2D, pageNumber: number, totalPages: number) {
  ctx.strokeStyle = '#DCD5C8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, 1650);
  ctx.lineTo(PAGE_WIDTH - 88, 1650);
  ctx.stroke();
  ctx.font = `21px ${UI_FONT}`;
  ctx.fillStyle = '#69736B';
  ctx.textAlign = 'left';
  ctx.fillText('Zayd’s Story Library', 90, 1692);
  ctx.textAlign = 'right';
  ctx.fillText(`${pageNumber} / ${totalPages}`, PAGE_WIDTH - 90, 1692);
  ctx.textAlign = 'left';
}

async function renderStoryPages(story: StoryRecord): Promise<HTMLCanvasElement[]> {
  const pages: HTMLCanvasElement[] = [];
  const coverImage = story.coverImage ? await loadImage(story.coverImage) : null;

  // Cover
  {
    const { canvas, ctx } = createCanvas();
    ctx.fillStyle = '#1B5E43';
    roundedRect(ctx, 88, 82, 270, 54, 27);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 21px ${UI_FONT}`;
    ctx.fillText('ILLUSTRATED STORYBOOK', 112, 117);

    ctx.fillStyle = '#21352A';
    ctx.font = `bold 66px ${FONT}`;
    let y = 260;
    for (const line of wrapText(ctx, story.title, 1060)) {
      ctx.fillText(line, 92, y);
      y += 82;
    }

    ctx.fillStyle = '#687168';
    ctx.font = `30px ${FONT}`;
    y += 8;
    for (const line of wrapText(ctx, story.subtitle || story.description, 1040)) {
      ctx.fillText(line, 94, y);
      y += 43;
    }

    if (coverImage) {
      drawImageCover(ctx, coverImage, 90, 570, 1060, 650);
    } else {
      ctx.fillStyle = '#E8EDE6';
      roundedRect(ctx, 90, 570, 1060, 650, 24);
      ctx.fillStyle = '#1B5E43';
      ctx.font = `bold 46px ${FONT}`;
      ctx.fillText('A story to read and share', 140, 900);
    }

    ctx.fillStyle = '#526257';
    ctx.font = `25px ${UI_FONT}`;
    ctx.fillText(`${story.authorName}  ·  ${story.ageRange}`, 96, 1295);
    ctx.fillStyle = '#6E756E';
    ctx.font = `25px ${FONT}`;
    let descY = 1365;
    for (const line of wrapText(ctx, story.description, 1040).slice(0, 4)) {
      ctx.fillText(line, 96, descY);
      descY += 38;
    }
    drawFooter(ctx, 1, story.chapters.length + 1);
    pages.push(canvas);
  }

  // One illustrated page for each chapter.
  for (let chapterIndex = 0; chapterIndex < story.chapters.length; chapterIndex++) {
    const chapter = story.chapters[chapterIndex];
    const image = chapter.imageSrc ? await loadImage(chapter.imageSrc) : coverImage;
    const { canvas, ctx } = createCanvas();

    ctx.fillStyle = '#1B5E43';
    ctx.font = `bold 22px ${UI_FONT}`;
    ctx.fillText(
      `CHAPTER ${String(chapter.chapterNumber).padStart(2, '0')}  ·  ${chapter.timeOfDay.toUpperCase()}`,
      92,
      105
    );

    ctx.fillStyle = '#25362C';
    ctx.font = `bold 50px ${FONT}`;
    let titleY = 185;
    for (const line of wrapText(ctx, chapter.title, 1050)) {
      ctx.fillText(line, 92, titleY);
      titleY += 62;
    }

    if (image) {
      drawImageCover(ctx, image, 90, 245, 1060, 570);
    } else {
      ctx.fillStyle = '#E8EDE6';
      roundedRect(ctx, 90, 245, 1060, 570, 24);
      ctx.fillStyle = '#1B5E43';
      ctx.font = `36px ${FONT}`;
      ctx.fillText('A moment in the story', 140, 545);
    }

    ctx.fillStyle = '#718074';
    ctx.font = `italic 22px ${FONT}`;
    const captionLines = wrapText(ctx, chapter.caption || chapter.imageAlt, 1040).slice(0, 2);
    let bodyY = 865;
    for (const line of captionLines) {
      ctx.fillText(line, 94, bodyY);
      bodyY += 32;
    }

    ctx.fillStyle = '#303A32';
    ctx.font = `28px ${FONT}`;
    bodyY += 20;
    for (const paragraph of chapter.paragraphs) {
      const lines = wrapText(ctx, paragraph.text, 1040);
      for (const line of lines) {
        if (bodyY > 1600) break;
        ctx.fillText(line, 94, bodyY);
        bodyY += 39;
      }
      bodyY += 20;
    }

    drawFooter(ctx, chapterIndex + 2, story.chapters.length + 1);
    pages.push(canvas);
  }

  return pages;
}

function canvasToJpegBytes(canvas: HTMLCanvasElement): Uint8Array {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function encodePdf(pages: HTMLCanvasElement[]): Blob {
  const encoder = new TextEncoder();
  const objects: Uint8Array[] = [];
  const pageRefs = pages.map((_, index) => `${3 + index * 3} 0 R`).join(' ');

  objects.push(encoder.encode('<< /Type /Catalog /Pages 2 0 R >>'));
  objects.push(encoder.encode(`<< /Type /Pages /Kids [ ${pageRefs} ] /Count ${pages.length} >>`));

  pages.forEach((canvas, index) => {
    const pageObject = 3 + index * 3;
    const imageObject = pageObject + 1;
    const contentObject = pageObject + 2;
    const jpeg = canvasToJpegBytes(canvas);
    const content = encoder.encode(
      `q\n${PDF_WIDTH} 0 0 ${PDF_HEIGHT} 0 0 cm\n/Im0 Do\nQ\n`
    );

    objects.push(encoder.encode(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_WIDTH} ${PDF_HEIGHT}] /Resources << /XObject << /Im0 ${imageObject} 0 R >> >> /Contents ${contentObject} 0 R >>`
    ));

    const imageHeader = encoder.encode(
      `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`
    );
    const imageFooter = encoder.encode('\nendstream');
    const imageObjectBytes = new Uint8Array(imageHeader.length + jpeg.length + imageFooter.length);
    imageObjectBytes.set(imageHeader, 0);
    imageObjectBytes.set(jpeg, imageHeader.length);
    imageObjectBytes.set(imageFooter, imageHeader.length + jpeg.length);
    objects.push(imageObjectBytes);

    const contentObjectBytes = encoder.encode(
      `<< /Length ${content.length} >>\nstream\n${new TextDecoder().decode(content)}endstream`
    );
    objects.push(contentObjectBytes);
  });

  const header = encoder.encode('%PDF-1.4\n% Storybook PDF\n');
  const chunks: Uint8Array[] = [header];
  const offsets: number[] = [0];
  let byteOffset = header.length;

  for (const object of objects) {
    offsets.push(byteOffset);
    const prefix = encoder.encode(`${offsets.length - 1} 0 obj\n`);
    const suffix = encoder.encode('\nendobj\n');
    chunks.push(prefix, object, suffix);
    byteOffset += prefix.length + object.length + suffix.length;
  }

  const xrefOffset = byteOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index < offsets.length; index++) {
    xref += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }
  const trailer = encoder.encode(
    `${xref}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );
  chunks.push(trailer);
  const blobParts: ArrayBuffer[] = chunks.map((chunk) => {
    const buffer = new ArrayBuffer(chunk.byteLength);
    new Uint8Array(buffer).set(chunk);
    return buffer;
  });
  return new Blob(blobParts, { type: 'application/pdf' });
}

function safeFileName(title: string): string {
  const normalized = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  return `${normalized || 'storybook'}.pdf`;
}

export async function downloadStoryAsPdf(story: StoryRecord): Promise<void> {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    throw new Error('PDF downloads are available in a web browser.');
  }
  const pages = await renderStoryPages(story);
  if (pages.length === 0) throw new Error('This story does not have any pages to export.');

  const blob = encodePdf(pages);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeFileName(story.title);
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
