import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
  type PDFImage,
} from "pdf-lib";
import { CATALOG } from "@/data/products";
import { PROJECTS, projectTypeLabel } from "@/data/projects";

export const runtime = "nodejs";
// The brochure is built from static site data, so it can be cached hard.
export const revalidate = 3600;

// ── Brand ────────────────────────────────────────────────────────────
const NAVY = rgb(0.031, 0.125, 0.184); // #08202F
const NAVY_MID = rgb(0.102, 0.353, 0.549); // #1A5A8C
const FLAME = rgb(0.925, 0.4, 0.094); // #EC6618
const WHITE = rgb(1, 1, 1);
const GREY = rgb(0.42, 0.45, 0.48);
const LIGHT = rgb(0.93, 0.95, 0.96);

const A4: [number, number] = [595.28, 841.89];
const M = 48; // page margin
const CONTENT_W = A4[0] - M * 2;

const SERVICES = [
  ["Reticulation System", "We design your entire GAS system."],
  ["Installation & Maintenance", "Tensed? We're here for you."],
  ["Industrial Gas System", "We do it also for industries."],
  ["Domestic Gas System", "Domestics or else, we do all."],
  ["Gas Related Products", "All kinds of GAS related products."],
  ["Consulting & Support", "Need consultant? Chill! We're for you."],
];

/** Greedy word wrap against the real measured width of the font. */
function wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
  const lines: string[] = [];
  let line = "";

  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawParagraph(
  page: PDFPage,
  text: string,
  opts: { x: number; y: number; font: PDFFont; size: number; width: number; color?: ReturnType<typeof rgb>; leading?: number }
) {
  const leading = opts.leading ?? opts.size * 1.55;
  let y = opts.y;
  for (const line of wrap(text, opts.font, opts.size, opts.width)) {
    page.drawText(line, { x: opts.x, y, size: opts.size, font: opts.font, color: opts.color ?? GREY });
    y -= leading;
  }
  return y;
}

/** Load an image from /public and embed it, tolerating a missing file. */
async function embed(pdf: PDFDocument, relPath: string): Promise<PDFImage | null> {
  try {
    const bytes = await readFile(path.join(process.cwd(), "public", relPath));
    return relPath.toLowerCase().endsWith(".png")
      ? await pdf.embedPng(bytes)
      : await pdf.embedJpg(bytes);
  } catch {
    return null;
  }
}

/** Fit an image inside a box, preserving aspect ratio. */
function contain(img: PDFImage, boxW: number, boxH: number) {
  const scale = Math.min(boxW / img.width, boxH / img.height);
  return { width: img.width * scale, height: img.height * scale };
}

function sectionTitle(page: PDFPage, text: string, y: number, bold: PDFFont) {
  page.drawText(text, { x: M, y, size: 20, font: bold, color: NAVY });
  page.drawRectangle({ x: M, y: y - 10, width: 48, height: 3, color: FLAME });
  return y - 34;
}

function footer(page: PDFPage, font: PDFFont, pageNo: number) {
  page.drawLine({
    start: { x: M, y: 52 },
    end: { x: A4[0] - M, y: 52 },
    thickness: 0.7,
    color: rgb(0.85, 0.87, 0.89),
  });
  page.drawText("Gas Buddy BD  ·  gasbuddybd.com  ·  01760 651234", {
    x: M, y: 38, size: 8, font, color: GREY,
  });
  page.drawText(String(pageNo), {
    x: A4[0] - M - font.widthOfTextAtSize(String(pageNo), 8),
    y: 38, size: 8, font, color: GREY,
  });
}

export async function GET() {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Gas Buddy BD — Corporate Brochure");
  pdf.setAuthor("Gas Buddy BD");
  pdf.setSubject("Industrial & Domestic LPG / SNG Gas Systems");
  pdf.setKeywords(["LPG", "SNG", "gas system", "Bangladesh", "Gas Buddy BD"]);
  pdf.setProducer("gasbuddybd.com");

  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const logo = await embed(pdf, "brand/logo.png");
  // The hero art is AVIF, which PDF cannot embed — use a project photo instead.
  const coverPhoto = await embed(pdf, "projects/gas-industry-factory.jpg");

  // ── Page 1 — Cover ────────────────────────────────────────────────
  {
    const p = pdf.addPage(A4);
    p.drawRectangle({ x: 0, y: 0, width: A4[0], height: A4[1], color: NAVY });

    if (coverPhoto) {
      // Photo band across the middle, dimmed by the navy panels above/below.
      const bandH = 300;
      const s = Math.max(A4[0] / coverPhoto.width, bandH / coverPhoto.height);
      p.drawImage(coverPhoto, {
        x: (A4[0] - coverPhoto.width * s) / 2,
        y: 250,
        width: coverPhoto.width * s,
        height: coverPhoto.height * s,
        opacity: 0.32,
      });
    }

    if (logo) {
      const { width, height } = contain(logo, 260, 90);
      // White plate keeps the two-colour logo legible on navy.
      p.drawRectangle({
        x: M - 12, y: A4[1] - 108 - 12, width: width + 24, height: height + 24,
        color: WHITE,
      });
      p.drawImage(logo, { x: M, y: A4[1] - 108, width, height });
    }

    p.drawText("CORPORATE", { x: M, y: 560, size: 15, font, color: FLAME });
    p.drawText("BROCHURE", { x: M, y: 528, size: 15, font, color: FLAME });

    p.drawText("Industrial GAS", { x: M, y: 190, size: 42, font: bold, color: WHITE });
    p.drawText("Solution & Equipment", { x: M, y: 146, size: 42, font: bold, color: WHITE });
    p.drawText("Supply", { x: M, y: 102, size: 42, font: bold, color: FLAME });

    p.drawRectangle({ x: M, y: 82, width: 60, height: 3, color: FLAME });
    p.drawText("Reliable.  Responsive.  Right here.", {
      x: M, y: 58, size: 11, font, color: rgb(1, 1, 1),
    });
  }

  // ── Page 2 — Who we are + services ────────────────────────────────
  {
    const p = pdf.addPage(A4);
    let y = A4[1] - 80;

    y = sectionTitle(p, "Who We Are", y, bold);
    y = drawParagraph(p, "We are a group of engineers who want to provide good quality and affordable gas systems in Bangladesh. Our experience lets us apply current technology to varied needs, and we have completed some of the most difficult gas system installations in the country. Cost savings, high safety, quality and efficiency are our priorities.", { x: M, y, font, size: 10.5, width: CONTENT_W });
    y -= 6;
    y = drawParagraph(p, "We are your one-stop shop for everything related to LPG and SNG gas systems — from design and installation through to maintenance. Our understanding of the market keeps us offering leading solutions.", { x: M, y, font, size: 10.5, width: CONTENT_W });

    y -= 12;
    p.drawText("Mr. Ahsan Habib", { x: M, y, size: 11, font: bold, color: NAVY });
    y -= 15;
    p.drawText("Chief Executive Officer, Gas Buddy BD", { x: M, y, size: 9.5, font, color: GREY });

    // Stat band
    y -= 44;
    p.drawRectangle({ x: M, y: y - 46, width: CONTENT_W, height: 68, color: LIGHT });
    const stats = [["12+", "Years Experience"], ["64", "Districts Covered"], ["120+", "Engineers & Crew"]];
    stats.forEach(([value, label], i) => {
      const cx = M + (CONTENT_W / 3) * i + CONTENT_W / 6;
      p.drawText(value, { x: cx - bold.widthOfTextAtSize(value, 20) / 2, y: y - 4, size: 20, font: bold, color: FLAME });
      p.drawText(label, { x: cx - font.widthOfTextAtSize(label, 8.5) / 2, y: y - 26, size: 8.5, font, color: GREY });
    });

    y -= 96;
    y = sectionTitle(p, "Our Services", y, bold);

    // Two columns of service cards
    const colW = (CONTENT_W - 16) / 2;
    SERVICES.forEach(([title, blurb], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = M + col * (colW + 16);
      const by = y - row * 74;

      p.drawRectangle({ x: bx, y: by - 56, width: colW, height: 62, color: LIGHT });
      p.drawRectangle({ x: bx, y: by - 56, width: 3, height: 62, color: FLAME });
      p.drawText(title, { x: bx + 14, y: by - 16, size: 10.5, font: bold, color: NAVY });
      drawParagraph(p, blurb, { x: bx + 14, y: by - 32, font, size: 8.5, width: colW - 28, leading: 11 });
    });

    footer(p, font, 2);
  }

  // ── Page 3 — Products ─────────────────────────────────────────────
  {
    const p = pdf.addPage(A4);
    let y = A4[1] - 80;
    y = sectionTitle(p, "Our Products", y, bold);
    y = drawParagraph(p, "LPG vaporizers, pressure regulators, detection units and complete gas-related equipment for industrial, auto gas, household and factory applications.", { x: M, y, font, size: 10, width: CONTENT_W });
    y -= 14;

    const cols = 3;
    const gap = 14;
    const cardW = (CONTENT_W - gap * (cols - 1)) / cols;
    const cardH = 168;

    for (let i = 0; i < CATALOG.length; i++) {
      const product = CATALOG[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = M + col * (cardW + gap);
      const by = y - row * (cardH + gap);

      p.drawRectangle({ x: bx, y: by - cardH, width: cardW, height: cardH, color: LIGHT });

      const img = await embed(pdf, product.image.replace(/^\//, ""));
      if (img) {
        const box = contain(img, cardW - 24, 96);
        p.drawImage(img, {
          x: bx + (cardW - box.width) / 2,
          y: by - 14 - box.height,
          width: box.width,
          height: box.height,
        });
      }

      const nameLines = wrap(product.name, bold, 8.5, cardW - 20).slice(0, 3);
      nameLines.forEach((line, li) => {
        p.drawText(line, { x: bx + 10, y: by - 124 - li * 11, size: 8.5, font: bold, color: NAVY });
      });
    }

    footer(p, font, 3);
  }

  // ── Page 4 — Projects ─────────────────────────────────────────────
  {
    const p = pdf.addPage(A4);
    let y = A4[1] - 80;
    y = sectionTitle(p, "Our Projects", y, bold);

    const rowH = 116;
    for (let i = 0; i < PROJECTS.length; i++) {
      const project = PROJECTS[i];
      const by = y - i * rowH;

      const img = await embed(pdf, project.image.replace(/^\//, ""));
      const thumbW = 150;
      const thumbH = 96;

      if (img) {
        const s = Math.max(thumbW / img.width, thumbH / img.height);
        // Clip by drawing the scaled image then masking the overflow with white.
        p.drawRectangle({ x: M, y: by - thumbH, width: thumbW, height: thumbH, color: LIGHT });
        p.drawImage(img, {
          x: M + (thumbW - img.width * s) / 2,
          y: by - thumbH + (thumbH - img.height * s) / 2,
          width: img.width * s,
          height: img.height * s,
        });
        // Mask left/right bleed
        p.drawRectangle({ x: 0, y: by - thumbH, width: M, height: thumbH, color: WHITE });
        p.drawRectangle({ x: M + thumbW, y: by - thumbH, width: A4[0] - M - thumbW, height: thumbH, color: WHITE });
      }

      const tx = M + thumbW + 16;
      const tw = A4[0] - M - tx;

      p.drawText(projectTypeLabel(project.type).toUpperCase(), {
        x: tx, y: by - 12, size: 7.5, font: bold, color: FLAME,
      });

      const titleLines = wrap(project.title, bold, 11, tw).slice(0, 2);
      titleLines.forEach((line, li) => {
        p.drawText(line, { x: tx, y: by - 30 - li * 14, size: 11, font: bold, color: NAVY });
      });

      drawParagraph(p, project.blurb, {
        x: tx,
        y: by - 34 - titleLines.length * 14,
        font,
        size: 8.5,
        width: tw,
        leading: 11.5,
      });
    }

    footer(p, font, 4);
  }

  // ── Page 5 — Contact ──────────────────────────────────────────────
  {
    const p = pdf.addPage(A4);
    p.drawRectangle({ x: 0, y: 0, width: A4[0], height: A4[1], color: NAVY });

    if (logo) {
      const { width, height } = contain(logo, 220, 80);
      p.drawRectangle({ x: M - 10, y: A4[1] - 110 - 10, width: width + 20, height: height + 20, color: WHITE });
      p.drawImage(logo, { x: M, y: A4[1] - 110, width, height });
    }

    let y = A4[1] - 200;
    p.drawText("Let's build it together", { x: M, y, size: 28, font: bold, color: WHITE });
    p.drawRectangle({ x: M, y: y - 16, width: 60, height: 3, color: FLAME });

    y -= 60;
    const rows: [string, string[]][] = [
      ["Address", ["House: 17, Road: 14, Block: L", "Aftabnagar, Dhaka-1212, Bangladesh"]],
      ["Phone", ["+880 1760 651234"]],
      ["Email", ["gasbuddybd@gmail.com", "contact@gasbuddybd.com"]],
      ["Website", ["gasbuddybd.com"]],
      ["Office Hours", ["Sat – Wed: 9:00 am – 5:00 pm", "Thu: 3:00 pm – 5:00 pm", "Fri: Closed"]],
    ];

    for (const [label, lines] of rows) {
      p.drawText(label.toUpperCase(), { x: M, y, size: 8, font: bold, color: FLAME });
      y -= 16;
      for (const line of lines) {
        p.drawText(line, { x: M, y, size: 11, font, color: WHITE });
        y -= 16;
      }
      y -= 12;
    }

    p.drawRectangle({ x: M, y: 92, width: CONTENT_W, height: 2, color: NAVY_MID });
    p.drawText("Reliable.  Responsive.  Right here.", { x: M, y: 68, size: 11, font: bold, color: FLAME });
    p.drawText(`© ${new Date().getFullYear()} Gas Buddy BD. All rights reserved.`, {
      x: M, y: 50, size: 8, font, color: rgb(0.65, 0.7, 0.74),
    });
  }

  const bytes = await pdf.save();

  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Gas-Buddy-BD-Corporate-Brochure.pdf"',
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
