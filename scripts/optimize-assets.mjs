import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import sharp from "sharp";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "raw-assets");
const HERO_OUT_DIR = path.join(ROOT, "public", "assets", "hero");
const BOOKS_OUT_DIR = path.join(ROOT, "public", "assets", "books");

const LIGHT_GIF = path.join(RAW_DIR, "IMG_8175.GIF");
const LIGHT_PNG = path.join(RAW_DIR, "IMG_4234.PNG");
const LIGHT_JPG = path.join(RAW_DIR, "IMG_8175.jpg");

const DARK_GIF = path.join(RAW_DIR, "IMG_8203.GIF");
const DARK_JPG = path.join(RAW_DIR, "IMG_8203.jpg");

fs.mkdirSync(HERO_OUT_DIR, { recursive: true });
fs.mkdirSync(BOOKS_OUT_DIR, { recursive: true });

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function solveHomography(dstPts, srcPts) {
  const A = [];
  const b = [];

  for (let i = 0; i < 4; i += 1) {
    const [x, y] = dstPts[i];
    const [u, v] = srcPts[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }

  const n = 8;
  for (let col = 0; col < n; col += 1) {
    let maxRow = col;
    for (let row = col + 1; row < n; row += 1) {
      if (Math.abs(A[row][col]) > Math.abs(A[maxRow][col])) {
        maxRow = row;
      }
    }
    [A[col], A[maxRow]] = [A[maxRow], A[col]];
    [b[col], b[maxRow]] = [b[maxRow], b[col]];

    const pivot = A[col][col];
    for (let row = col + 1; row < n; row += 1) {
      const factor = A[row][col] / pivot;
      for (let k = col; k < n; k += 1) {
        A[row][k] -= factor * A[col][k];
      }
      b[row] -= factor * b[col];
    }
  }

  const h = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) {
    let sum = b[i];
    for (let j = i + 1; j < n; j += 1) {
      sum -= A[i][j] * h[j];
    }
    h[i] = sum / A[i][i];
  }

  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
}

function warpPerspective(rawBuffer, srcW, srcH, channels, srcQuad, dstW, dstH) {
  const dstPts = [
    [0, 0],
    [dstW - 1, 0],
    [dstW - 1, dstH - 1],
    [0, dstH - 1],
  ];
  const H = solveHomography(dstPts, srcQuad);
  const out = Buffer.alloc(dstW * dstH * channels);

  for (let y = 0; y < dstH; y += 1) {
    for (let x = 0; x < dstW; x += 1) {
      const denom = H[6] * x + H[7] * y + H[8];
      const u = (H[0] * x + H[1] * y + H[2]) / denom;
      const v = (H[3] * x + H[4] * y + H[5]) / denom;

      const x0 = Math.floor(u);
      const y0 = Math.floor(v);
      const dx = u - x0;
      const dy = v - y0;

      const cx0 = Math.max(0, Math.min(srcW - 1, x0));
      const cx1 = Math.max(0, Math.min(srcW - 1, x0 + 1));
      const cy0 = Math.max(0, Math.min(srcH - 1, y0));
      const cy1 = Math.max(0, Math.min(srcH - 1, y0 + 1));

      const outIdx = (y * dstW + x) * channels;
      for (let c = 0; c < channels; c += 1) {
        const p00 = rawBuffer[(cy0 * srcW + cx0) * channels + c];
        const p10 = rawBuffer[(cy0 * srcW + cx1) * channels + c];
        const p01 = rawBuffer[(cy1 * srcW + cx0) * channels + c];
        const p11 = rawBuffer[(cy1 * srcW + cx1) * channels + c];

        const top = p00 * (1 - dx) + p10 * dx;
        const bottom = p01 * (1 - dx) + p11 * dx;
        out[outIdx + c] = Math.round(top * (1 - dy) + bottom * dy);
      }
    }
  }

  return out;
}

async function generateResponsiveStaticHero(variant, sourcePath) {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing static hero source for ${variant}: ${sourcePath}`);
  }

  const widths = [480, 960, 1440];
  console.log(`\n--- Static Responsive Hero Images (${variant}) ---`);

  for (const width of widths) {
    const pipeline = sharp(sourcePath).resize({
      width,
      withoutEnlargement: true,
    });

    const avifPath = path.join(HERO_OUT_DIR, `hero-${variant}-${width}.avif`);
    const webpPath = path.join(HERO_OUT_DIR, `hero-${variant}-${width}.webp`);
    const jpgPath = path.join(HERO_OUT_DIR, `hero-${variant}-${width}.jpg`);

    await pipeline
      .clone()
      .avif({ quality: width === 480 ? 52 : 58, effort: 6 })
      .toFile(avifPath);

    await pipeline
      .clone()
      .webp({ quality: width === 480 ? 74 : 80, effort: 6 })
      .toFile(webpPath);

    await pipeline
      .clone()
      .jpeg({ quality: width === 480 ? 76 : 82, mozjpeg: true, progressive: true })
      .toFile(jpgPath);

    const avifSize = fs.statSync(avifPath).size;
    const webpSize = fs.statSync(webpPath).size;
    const jpgSize = fs.statSync(jpgPath).size;

    console.log(
      `  ${variant} ${width}w -> AVIF: ${formatKb(avifSize)} | WebP: ${formatKb(webpSize)} | JPG: ${formatKb(jpgSize)}`
    );

    if (
      width === 480 &&
      (avifSize > 100 * 1024 || webpSize > 100 * 1024 || jpgSize > 100 * 1024)
    ) {
      throw new Error(`Mobile 480w static hero (${variant}) exceeded 100 KB target!`);
    }
  }
}

function generateAnimatedHeroVideoPair(variant, gifPath) {
  if (!fs.existsSync(gifPath)) {
    throw new Error(`Missing raw hero GIF for ${variant}: ${gifPath}`);
  }
  if (!ffmpegPath) {
    throw new Error("ffmpeg-static binary path not found");
  }

  const mp4Out = path.join(HERO_OUT_DIR, `hero-${variant}.mp4`);
  const webmOut = path.join(HERO_OUT_DIR, `hero-${variant}.webm`);

  console.log(`\n--- Animated Hero Videos (${variant} from ${path.basename(gifPath)}) ---`);

  // H.264 MP4 with faststart and even dimensions
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-i",
      gifPath,
      "-an",
      "-vf",
      "scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "26",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      mp4Out,
    ],
    { stdio: "pipe" }
  );

  // VP9 WebM muted
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-i",
      gifPath,
      "-an",
      "-vf",
      "scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos",
      "-c:v",
      "libvpx-vp9",
      "-b:v",
      "0",
      "-crf",
      "35",
      "-deadline",
      "good",
      "-cpu-used",
      "2",
      "-row-mt",
      "1",
      "-pix_fmt",
      "yuv420p",
      webmOut,
    ],
    { stdio: "pipe" }
  );

  const mp4Size = fs.statSync(mp4Out).size;
  const webmSize = fs.statSync(webmOut).size;
  console.log(`  hero-${variant}.mp4  -> ${formatKb(mp4Size)} (${formatMb(mp4Size)})`);
  console.log(`  hero-${variant}.webm -> ${formatKb(webmSize)} (${formatMb(webmSize)})`);

  const maxBytes = 1.2 * 1024 * 1024;
  if (mp4Size > maxBytes || webmSize > maxBytes) {
    throw new Error(`Animated hero video (${variant}) exceeded 1.2 MB target!`);
  }
}

async function generateAllHeroAssets() {
  // Ensure raw-assets/IMG_8175.jpg exists alongside original PNG
  if (fs.existsSync(LIGHT_PNG) && !fs.existsSync(LIGHT_JPG)) {
    await sharp(LIGHT_PNG).jpeg({ quality: 92, mozjpeg: true }).toFile(LIGHT_JPG);
  }

  // Light / White mode hero (existing GIF + PNG)
  const lightStaticSource = fs.existsSync(LIGHT_PNG) ? LIGHT_PNG : LIGHT_JPG;
  await generateResponsiveStaticHero("light", lightStaticSource);
  generateAnimatedHeroVideoPair("light", LIGHT_GIF);

  // Dark mode hero (new dark-mode GIF + static image)
  const darkStaticSource = fs.existsSync(DARK_JPG) ? DARK_JPG : DARK_GIF;
  await generateResponsiveStaticHero("dark", darkStaticSource);
  generateAnimatedHeroVideoPair("dark", DARK_GIF);
}

async function extractBookCovers() {
  if (!fs.existsSync(LIGHT_PNG)) {
    throw new Error(`Missing high-res artwork ${LIGHT_PNG} for book cover extraction`);
  }

  const { data, info } = await sharp(LIGHT_PNG)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const books = [
    {
      slug: "al-jinn",
      quad: [
        [176, 198],
        [356, 168],
        [420, 456],
        [235, 492],
      ],
    },
    {
      slug: "rechaa",
      quad: [
        [410, 113],
        [595, 88],
        [640, 376],
        [454, 404],
      ],
    },
    {
      slug: "arousset-el-kasba",
      quad: [
        [697, 29],
        [933, 25],
        [933, 365],
        [697, 369],
      ],
    },
    {
      slug: "dinator",
      quad: [
        [1046, 86],
        [1255, 112],
        [1215, 399],
        [1008, 372],
      ],
    },
    {
      slug: "melikana",
      quad: [
        [1326, 166],
        [1510, 200],
        [1446, 488],
        [1260, 452],
      ],
    },
  ];

  const coverW = 480;
  const coverH = 640;
  console.log("\n--- Optimized Book Covers (480x640) ---");

  const extraCoverSlugs = [
    "arousset-el-kasba-en",
    "el-mutamarid-x",
    "el-mutamarid-trilogy-pack",
    "el-mutamarid-1",
    "el-mutamarid-2",
    "el-mutamarid-3",
    "al-mushannaq",
    "sigara-afdal-min-wajhik",
  ];

  const findCoverSource = (slug) => {
    for (const ext of [".png", ".jpg", ".jpeg", ".webp"]) {
      const candidate = path.join(RAW_DIR, "covers", `${slug}${ext}`);
      if (fs.existsSync(candidate)) return candidate;
    }
    return null;
  };

  for (const book of books) {
    const cleanOverride = findCoverSource(book.slug);
    let base;

    if (cleanOverride) {
      base = sharp(cleanOverride)
        .resize(coverW, coverH, { fit: "cover", position: "center" })
        .sharpen({ sigma: 0.6 });
    } else {
      const warped = warpPerspective(
        data,
        info.width,
        info.height,
        info.channels,
        book.quad,
        coverW,
        coverH
      );

      base = sharp(warped, {
        raw: { width: coverW, height: coverH, channels: info.channels },
      })
        .sharpen({ sigma: 0.8 })
        .removeAlpha();
    }

    const webpPath = path.join(BOOKS_OUT_DIR, `${book.slug}.webp`);
    const jpgPath = path.join(BOOKS_OUT_DIR, `${book.slug}.jpg`);

    await base.clone().webp({ quality: 84 }).toFile(webpPath);
    await base.clone().jpeg({ quality: 84, mozjpeg: true, progressive: true }).toFile(jpgPath);

    console.log(
      `  ${book.slug} -> WebP: ${formatKb(fs.statSync(webpPath).size)} | JPG: ${formatKb(fs.statSync(jpgPath).size)}`
    );
  }

  for (const slug of extraCoverSlugs) {
    const source = findCoverSource(slug);
    if (!source) continue;

    const base = sharp(source)
      .resize(coverW, coverH, { fit: "cover", position: "center" })
      .sharpen({ sigma: 0.6 });

    const webpPath = path.join(BOOKS_OUT_DIR, `${slug}.webp`);
    const jpgPath = path.join(BOOKS_OUT_DIR, `${slug}.jpg`);

    await base.clone().webp({ quality: 84 }).toFile(webpPath);
    await base.clone().jpeg({ quality: 84, mozjpeg: true, progressive: true }).toFile(jpgPath);

    console.log(
      `  ${slug} -> WebP: ${formatKb(fs.statSync(webpPath).size)} | JPG: ${formatKb(fs.statSync(jpgPath).size)}`
    );
  }
}

async function main() {
  const booksOnly = process.argv.includes("--books-only");
  if (!booksOnly) {
    await generateAllHeroAssets();
  }
  await extractBookCovers();
  console.log("\nAll assets optimized successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
