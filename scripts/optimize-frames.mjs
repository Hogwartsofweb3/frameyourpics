import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const RAW_DIR = path.join(process.cwd(), "Frame images");
const OUT_DIR = path.join(process.cwd(), "public", "frames");

const FRAME_MAP = [
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2.jpeg", slug: "fyp-01-ivory-gallery-flat" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (1).jpeg", slug: "fyp-02-ebony-antique-gold-beaded" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (2).jpeg", slug: "fyp-03-noir-beaded-classic" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (3).jpeg", slug: "fyp-04-heritage-bronze-espresso" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (4).jpeg", slug: "fyp-05-pewter-gunmetal-beaded" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (5).jpeg", slug: "fyp-06-gilded-noir-gallery" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (6).jpeg", slug: "fyp-07-royal-mahogany-stepped" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (7).jpeg", slug: "fyp-08-baroque-acanthus-gold" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (8).jpeg", slug: "fyp-09-slim-pure-white" },
  { src: "Gemini_Generated_Image_4mq2r24mq2r24mq2 (9).jpeg", slug: "fyp-10-panoramic-charcoal-beaded" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve.jpeg", slug: "fyp-11-cherry-mahogany-beaded" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (1).jpeg", slug: "fyp-12-stepped-gallery-white" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (2).jpeg", slug: "fyp-13-imperial-black-gold-scroll" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (3).jpeg", slug: "fyp-14-venetian-dark-bronze-scroll" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (4).jpeg", slug: "fyp-15-sovereign-gilded-baroque" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (5).jpeg", slug: "fyp-16-obsidian-brass-filigree" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (6).jpeg", slug: "fyp-17-rosewood-beaded-portrait" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (7).jpeg", slug: "fyp-18-brushed-champagne-pewter" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (8).jpeg", slug: "fyp-19-versailles-ivory-gold-scroll" },
  { src: "Gemini_Generated_Image_b9vemeb9vemeb9ve (9).jpeg", slug: "fyp-20-florentine-antique-brass" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb.jpeg", slug: "fyp-21-regency-espresso-gold-crest" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (1).jpeg", slug: "fyp-22-diplomat-gold-ebony" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (2).jpeg", slug: "fyp-23-alabaster-gold-double-trim" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (3).jpeg", slug: "fyp-24-tuxedo-black-gold-fillet" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (4).jpeg", slug: "fyp-25-presidential-mahogany-gold" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (5).jpeg", slug: "fyp-26-emerald-heritage-green" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (6).jpeg", slug: "fyp-27-driftwood-slate-gold-fillet" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (7).jpeg", slug: "fyp-28-crimson-burgundy-rounded" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (8).jpeg", slug: "fyp-29-chestnut-walnut-beaded" },
  { src: "Gemini_Generated_Image_buhapbuhapbuhapb (9).jpeg", slug: "fyp-30-modernist-matte-black" },
  { src: "Gemini_Generated_Image_nhjxqpnhjxqpnhjx.jpeg", slug: "fyp-31-natural-blond-ash" },
  { src: "Gemini_Generated_Image_nhjxqpnhjxqpnhjx (1).jpeg", slug: "fyp-32-satin-black-cove" },
  { src: "Gemini_Generated_Image_nhjxqpnhjxqpnhjx (2).jpeg", slug: "fyp-33-royal-obsidian-gold-baroque" },
];

fs.mkdirSync(OUT_DIR, { recursive: true });

let totalBefore = 0;
let totalAfter = 0;

for (const item of FRAME_MAP) {
  const inputPath = path.join(RAW_DIR, item.src);
  const outputPath = path.join(OUT_DIR, `${item.slug}.webp`);

  const statBefore = fs.statSync(inputPath);
  totalBefore += statBefore.size;

  const meta = await sharp(inputPath).metadata();
  const isWide = (meta.width || 1) > (meta.height || 1);

  await sharp(inputPath)
    .resize({
      width: isWide ? 960 : 720,
      height: isWide ? 540 : 960,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 76, effort: 6 })
    .toFile(outputPath);

  const statAfter = fs.statSync(outputPath);
  totalAfter += statAfter.size;
  console.log(
    `${item.slug}.webp: ${(statBefore.size / 1024).toFixed(0)} KB -> ${(
      statAfter.size / 1024
    ).toFixed(1)} KB (${wxh(meta)})`
  );
}

function wxh(m) {
  return `${m.width}x${m.height}`;
}

console.log(
  `\nDONE! Compressed 33 frames: ${(totalBefore / (1024 * 1024)).toFixed(2)} MB -> ${(
    totalAfter /
    (1024 * 1024)
  ).toFixed(2)} MB`
);
