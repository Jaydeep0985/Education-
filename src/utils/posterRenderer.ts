import JSZip from 'jszip';
import { ERA_MAP } from '../data';
import { NotePage } from '../types/history';

const POSTER_W = 1400;
const POSTER_H = 2240;

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (imageCache.has(src)) {
    return Promise.resolve(imageCache.get(src)!);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sx: number,
  sy: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);
  ctx.strokeStyle = '#E8C55A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(0, 0);
  ctx.lineTo(26, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, 8, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#F8DF95';
  ctx.fill();
  ctx.restore();
}

function drawSectionBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  items: string[],
  isBullet = true,
  fontSize = 18
) {
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(11, 24, 52, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Header bar
  drawRoundedRect(ctx, x + 1, y + 1, w - 2, 40, 9);
  ctx.fillStyle = 'rgba(212, 175, 55, 0.14)';
  ctx.fill();

  ctx.fillStyle = '#F8DF95';
  ctx.font = '700 19px "Noto Serif Gujarati", "Noto Sans Gujarati", sans-serif';
  ctx.fillText(title, x + 18, y + 28);

  // Content
  ctx.fillStyle = '#F3EBDC';
  ctx.font = `400 ${fontSize}px "Noto Sans Gujarati", "Plus Jakarta Sans", sans-serif`;
  let cursorY = y + 66;
  const maxW = w - 36;
  const lineH = fontSize * 1.46;

  for (const item of items) {
    if (cursorY > y + h - 14) break;
    const prefix = isBullet ? '• ' : '';
    const lines = wrapLines(ctx, `${prefix}${item}`, maxW);
    for (const line of lines) {
      if (cursorY > y + h - 14) break;
      ctx.fillText(line, x + 18, cursorY);
      cursorY += lineH;
    }
    cursorY += 4;
  }
}

export async function renderNotePosterCanvas(page: NotePage): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d')!;
  const era = ERA_MAP[page.era];

  // Deep midnight navy gradient background
  const bg = ctx.createLinearGradient(0, 0, POSTER_W, POSTER_H);
  bg.addColorStop(0, '#040A17');
  bg.addColorStop(0.5, '#091632');
  bg.addColorStop(1, '#040A17');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);

  // Outer Royal Gold Double Frame
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  ctx.strokeRect(26, 26, POSTER_W - 52, POSTER_H - 52);

  ctx.strokeStyle = 'rgba(248, 223, 149, 0.48)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(38, 38, POSTER_W - 76, POSTER_H - 76);

  drawCornerOrnament(ctx, 48, 48, 1, 1);
  drawCornerOrnament(ctx, POSTER_W - 48, 48, -1, 1);
  drawCornerOrnament(ctx, 48, POSTER_H - 48, 1, -1);
  drawCornerOrnament(ctx, POSTER_W - 48, POSTER_H - 48, -1, -1);

  // HERO BANNER (with real generated 3D artwork)
  const heroX = 64;
  const heroY = 64;
  const heroW = POSTER_W - 128;
  const heroH = 340;

  drawRoundedRect(ctx, heroX, heroY, heroW, heroH, 14);
  ctx.save();
  ctx.clip();

  ctx.fillStyle = '#071229';
  ctx.fillRect(heroX, heroY, heroW, heroH);

  const eraImg = await loadImage(era.imagePath);
  if (eraImg) {
    const scale = Math.max(heroW / eraImg.width, heroH / eraImg.height);
    const iw = eraImg.width * scale;
    const ih = eraImg.height * scale;
    ctx.drawImage(eraImg, heroX + (heroW - iw) * 0.65, heroY + (heroH - ih) * 0.5, iw, ih);
  }

  // Measured dark-navy scrim for legible golden left title
  const scrim = ctx.createLinearGradient(heroX, 0, heroX + heroW * 0.85, 0);
  scrim.addColorStop(0, 'rgba(4, 10, 23, 0.96)');
  scrim.addColorStop(0.55, 'rgba(4, 10, 23, 0.82)');
  scrim.addColorStop(1, 'rgba(4, 10, 23, 0.20)');
  ctx.fillStyle = scrim;
  ctx.fillRect(heroX, heroY, heroW, heroH);
  ctx.restore();

  drawRoundedRect(ctx, heroX, heroY, heroW, heroH, 14);
  ctx.strokeStyle = 'rgba(232, 197, 90, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Chapter number & Era kicker
  ctx.fillStyle = '#F8DF95';
  ctx.font = '600 20px "IBM Plex Mono", "Noto Sans Gujarati", monospace';
  const padded = String(page.pageNumber).padStart(2, '0');
  ctx.fillText(`પેજ ${padded} / 100   ·   ${era.guTitle}   ·   ${page.period}`, heroX + 36, heroY + 56);

  // Gold horizontal hairline under kicker
  ctx.strokeStyle = 'rgba(232, 197, 90, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(heroX + 36, heroY + 74);
  ctx.lineTo(heroX + 640, heroY + 74);
  ctx.stroke();

  // 3D Embossed Golden Title
  const titleGrad = ctx.createLinearGradient(0, heroY + 95, 0, heroY + 210);
  titleGrad.addColorStop(0, '#FFF6CF');
  titleGrad.addColorStop(0.45, '#E8C55A');
  titleGrad.addColorStop(1, '#B3851B');

  ctx.font = '700 48px "Noto Serif Gujarati", "Cinzel", serif';
  const titleLines = wrapLines(ctx, page.titleGu, 760);
  let ty = heroY + 138;
  for (const tl of titleLines.slice(0, 2)) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillText(tl, heroX + 38, ty + 4);
    ctx.fillStyle = titleGrad;
    ctx.fillText(tl, heroX + 36, ty);
    ty += 62;
  }

  ctx.fillStyle = '#CBD7EE';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${page.titleEn}   ·   ${page.paper}`, heroX + 36, Math.max(ty + 6, heroY + 285));

  // Intro line inside hero
  ctx.fillStyle = '#F0E6CE';
  ctx.font = '400 18px "Noto Sans Gujarati", sans-serif';
  const introPreview = wrapLines(ctx, page.intro, 740).slice(0, 2);
  let iy = heroY + 242;
  if (titleLines.length === 1) {
    for (const il of introPreview) {
      ctx.fillText(il, heroX + 36, iy);
      iy += 28;
    }
  }

  // GRID BODY (Clean, spacious, 100% readable 15 sections)
  const colGap = 24;
  const contentX = 64;
  const contentW = POSTER_W - 128;
  const halfW = (contentW - colGap) / 2;
  let y = 428;

  // Row 1: 1. પરિચય & 2. મૂળભૂત ખ્યાલો | 3. સિદ્ધાંતો & 4. વર્ગીકરણ
  drawSectionBox(
    ctx,
    contentX,
    y,
    halfW,
    220,
    '1-2. પરિચય અને મૂળભૂત ખ્યાલો',
    [page.intro, ...page.concepts.slice(0, 2)],
    true,
    17
  );
  drawSectionBox(
    ctx,
    contentX + halfW + colGap,
    y,
    halfW,
    220,
    '3-4. મુખ્ય સિદ્ધાંતો અને વર્ગીકરણ',
    [...page.principles.slice(0, 1), ...page.classification.slice(0, 3)],
    true,
    17
  );
  y += 240;

  // Row 2: 5. ઐતિહાસિક પૃષ્ઠભૂમિ & 6. તથ્યો | 7. કારણો અને અસરો
  drawSectionBox(
    ctx,
    contentX,
    y,
    halfW,
    235,
    '5-6. ઐતિહાસિક પૃષ્ઠભૂમિ અને તથ્યો',
    [page.background, ...page.keyFacts.slice(0, 2)],
    true,
    17
  );
  drawSectionBox(
    ctx,
    contentX + halfW + colGap,
    y,
    halfW,
    235,
    '7. કારણો અને અસરો',
    [
      ...page.causesEffects.causes.slice(0, 2).map((c) => `કારણ: ${c}`),
      ...page.causesEffects.effects.slice(0, 2).map((e) => `અસર: ${e}`),
    ],
    true,
    17
  );
  y += 255;

  // Row 3: 8-9. નીતિઓ અને સ્ત્રોતો | 10-11. પડકારો, ઉકેલો અને Current Affairs
  drawSectionBox(
    ctx,
    contentX,
    y,
    halfW,
    225,
    '8-9. યોજનાઓ, નીતિઓ અને સ્ત્રોતો',
    [...page.schemesPolicies.slice(0, 2), ...page.committeesReports.slice(0, 2)],
    true,
    17
  );
  drawSectionBox(
    ctx,
    contentX + halfW + colGap,
    y,
    halfW,
    225,
    '10-11. પડકારો, ઉકેલો અને Current Affairs',
    [
      `પડકાર: ${page.challengesSolutions.challenges[0] ?? ''}`,
      `ઉકેલ: ${page.challengesSolutions.solutions[0] ?? ''}`,
      `વર્તમાન: ${page.currentAffairs}`,
    ],
    true,
    17
  );
  y += 245;

  // Row 4: Full-Width Timeline + Comparison Table
  const tableH = 225;
  drawRoundedRect(ctx, contentX, y, contentW, tableH, 10);
  ctx.fillStyle = 'rgba(11, 24, 52, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#F8DF95';
  ctx.font = '700 19px "Noto Serif Gujarati", sans-serif';
  ctx.fillText('તુલનાત્મક કોષ્ટક અને કાળક્રમ (Timeline)', contentX + 18, y + 32);

  // Left half: Comparison table
  const tw = contentW * 0.56;
  const tx = contentX + 18;
  const tyStart = y + 52;
  const colWidths = [tw * 0.28, tw * 0.36, tw * 0.36];
  ctx.fillStyle = 'rgba(212, 175, 55, 0.2)';
  ctx.fillRect(tx, tyStart, tw, 34);
  ctx.fillStyle = '#FFF0BE';
  ctx.font = '600 16px "Noto Sans Gujarati", sans-serif';
  let cx = tx + 10;
  page.table.headers.forEach((hdr, i) => {
    ctx.fillText(hdr, cx, tyStart + 23);
    cx += colWidths[i];
  });

  page.table.rows.slice(0, 3).forEach((row, rIdx) => {
    const ry = tyStart + 34 + rIdx * 40;
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx, ry);
    ctx.lineTo(tx + tw, ry);
    ctx.stroke();

    ctx.fillStyle = '#EDE4CE';
    ctx.font = '400 15px "Noto Sans Gujarati", sans-serif';
    ctx.fillText(row.col1.slice(0, 18), tx + 10, ry + 26);
    ctx.fillText(row.col2.slice(0, 22), tx + colWidths[0] + 10, ry + 26);
    ctx.fillText(row.col3.slice(0, 22), tx + colWidths[0] + colWidths[1] + 10, ry + 26);
  });

  // Right half: Timeline visual
  const tlX = contentX + tw + 46;
  const tlW = contentW - tw - 64;
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(tlX + 12, y + 66);
  ctx.lineTo(tlX + 12, y + tableH - 28);
  ctx.stroke();

  page.timeline.slice(0, 3).forEach((t, i) => {
    const ny = y + 72 + i * 48;
    ctx.save();
    ctx.translate(tlX + 12, ny);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#F8DF95';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
    ctx.fillStyle = '#F8DF95';
    ctx.font = '600 16px "IBM Plex Mono", "Noto Sans Gujarati", monospace';
    ctx.fillText(t.year, tlX + 32, ny + 4);
    ctx.fillStyle = '#E6DCCA';
    ctx.font = '400 15px "Noto Sans Gujarati", sans-serif';
    ctx.fillText(t.event.slice(0, 36), tlX + 32, ny + 24);
  });

  y += tableH + 20;

  // Row 5: 12. Prelims High-Yield & 13. Mains Analysis
  drawSectionBox(
    ctx,
    contentX,
    y,
    halfW,
    210,
    '12. Prelims માટે મહત્વપૂર્ણ મુદ્દાઓ',
    page.prelimsPoints.slice(0, 3),
    true,
    17
  );
  drawSectionBox(
    ctx,
    contentX + halfW + colGap,
    y,
    halfW,
    210,
    '13. Mains માટે વિશ્લેષણાત્મક મુદ્દાઓ',
    page.mainsAnalysis.slice(0, 3),
    true,
    17
  );
  y += 230;

  // Row 6: 14. Visual Mind Map Diagram
  const mmH = 260;
  drawRoundedRect(ctx, contentX, y, contentW, mmH, 10);
  ctx.fillStyle = 'rgba(8, 19, 43, 0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#F8DF95';
  ctx.font = '700 19px "Noto Serif Gujarati", sans-serif';
  ctx.fillText('14. ફ્લોચાર્ટ અને માઇન્ડ મેપ', contentX + 18, y + 32);

  const mcx = contentX + contentW / 2;
  const mcy = y + mmH / 2 + 12;

  const branchCoords: Array<[number, number, 'left' | 'right']> = [
    [contentX + 185, y + 84, 'left'],
    [contentX + 185, y + 146, 'left'],
    [contentX + 185, y + 208, 'left'],
    [contentX + contentW - 185, y + 84, 'right'],
    [contentX + contentW - 185, y + 146, 'right'],
    [contentX + contentW - 185, y + 208, 'right'],
  ];

  // Connector lines
  ctx.strokeStyle = 'rgba(232, 197, 90, 0.55)';
  ctx.lineWidth = 2;
  branchCoords.forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.moveTo(mcx, mcy);
    ctx.bezierCurveTo((mcx + bx) / 2, mcy, (mcx + bx) / 2, by, bx, by);
    ctx.stroke();
  });

  // Central gold oval node
  drawRoundedRect(ctx, mcx - 145, mcy - 34, 290, 68, 34);
  const cGrad = ctx.createLinearGradient(mcx - 145, mcy - 34, mcx + 145, mcy + 34);
  cGrad.addColorStop(0, '#F8DF95');
  cGrad.addColorStop(1, '#B8891B');
  ctx.fillStyle = cGrad;
  ctx.fill();
  ctx.fillStyle = '#071126';
  ctx.font = '700 18px "Noto Serif Gujarati", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(page.titleGu.slice(0, 22), mcx, mcy + 6);

  // Branch boxes
  page.mindMap.branches.slice(0, 6).forEach((b, i) => {
    const [bx, by] = branchCoords[i];
    drawRoundedRect(ctx, bx - 155, by - 22, 310, 44, 8);
    ctx.fillStyle = '#0E1F42';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 197, 90, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#F8DF95';
    ctx.font = '600 15px "Noto Sans Gujarati", sans-serif';
    const snippet = (b.children[0] ?? '').slice(0, 24);
    ctx.fillText(`${b.label}: ${snippet}`, bx, by + 5);
  });
  ctx.textAlign = 'left';

  y += mmH + 20;

  // Row 7: 15. UPSC પ્રશ્નો અને નિષ્કર્ષ
  const qH = POSTER_H - y - 92;
  drawSectionBox(
    ctx,
    contentX,
    y,
    contentW,
    qH,
    '15. UPSC પ્રશ્નો (Prelims MCQ + Mains) અને નિષ્કર્ષ',
    [
      `Prelims MCQ: ${page.upscQuestion.prelimsMcq.question}`,
      `વિકલ્પો: (A) ${page.upscQuestion.prelimsMcq.options[0]}   (B) ${page.upscQuestion.prelimsMcq.options[1]}   (C) ${page.upscQuestion.prelimsMcq.options[2]}   (D) ${page.upscQuestion.prelimsMcq.options[3]}`,
      `સાચો જવાબ: ${['A', 'B', 'C', 'D'][page.upscQuestion.prelimsMcq.answerIndex]} — ${page.upscQuestion.prelimsMcq.explanation}`,
      `Mains પ્રશ્ન: ${page.upscQuestion.mainsPrompt}`,
      `નિષ્કર્ષ: ${page.upscQuestion.conclusion}`,
    ],
    false,
    17
  );

  // Footer
  ctx.fillStyle = 'rgba(232, 197, 90, 0.78)';
  ctx.font = '500 16px "Noto Sans Gujarati", "IBM Plex Mono", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `UPSC CSE ઇતિહાસ · શુદ્ધ ગુજરાતી વિઝ્યુઅલ નોટ્સ · પેજ ${padded} / 100 · ${era.enTitle}`,
    POSTER_W / 2,
    POSTER_H - 56
  );
  ctx.textAlign = 'left';

  return canvas;
}

export async function downloadNotePosterPng(page: NotePage): Promise<void> {
  const canvas = await renderNotePosterCanvas(page);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png', 1.0)
  );
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const padded = String(page.pageNumber).padStart(2, '0');
  a.href = url;
  a.download = `UPSC-History-Page-${padded}-${page.era}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadBatchZip(
  pages: NotePage[],
  zipName: string,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const zip = new JSZip();
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    onProgress?.(i + 1, pages.length);
    const canvas = await renderNotePosterCanvas(page);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png', 0.96)
    );
    if (blob) {
      const padded = String(page.pageNumber).padStart(3, '0');
      zip.file(`Page-${padded}-${page.era}.png`, blob);
    }
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${zipName}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}
