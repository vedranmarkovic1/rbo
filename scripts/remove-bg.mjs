import sharp from "sharp";
import fs from "fs";
import path from "path";

// Find the image file
const possiblePaths = [
  "/public/images/rbo-grb-original.png",
  "public/images/rbo-grb-original.png",
  "./public/images/rbo-grb-original.png",
];

let inputPath = null;
for (const p of possiblePaths) {
  if (fs.existsSync(p)) {
    inputPath = p;
    break;
  }
}

// Also try to find it by walking common dirs
if (!inputPath) {
  const searchDirs = ["/", "/app", "/tmp"];
  for (const dir of searchDirs) {
    try {
      const entries = fs.readdirSync(dir);
      console.log(`Contents of ${dir}:`, entries.slice(0, 20));
    } catch (e) {
      console.log(`Cannot read ${dir}:`, e.message);
    }
  }
  console.log("CWD:", process.cwd());
  try {
    const cwdEntries = fs.readdirSync(process.cwd());
    console.log("CWD contents:", cwdEntries);
    if (cwdEntries.includes("public")) {
      const pubEntries = fs.readdirSync(path.join(process.cwd(), "public"));
      console.log("public/ contents:", pubEntries);
      if (pubEntries.includes("images")) {
        const imgEntries = fs.readdirSync(path.join(process.cwd(), "public", "images"));
        console.log("public/images/ contents:", imgEntries);
        const found = imgEntries.find(f => f.includes("rbo-grb"));
        if (found) {
          inputPath = path.join(process.cwd(), "public", "images", found);
        }
      }
    }
  } catch (e) {
    console.log("Error exploring CWD:", e.message);
  }
}

if (!inputPath) {
  console.error("Cannot find rbo-grb-original.png");
  process.exit(1);
}

console.log("Found image at:", inputPath);
const outputPath = inputPath.replace("rbo-grb-original.png", "rbo-grb.png");

const image = sharp(inputPath);
const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });

const pixels = new Uint8Array(data);
const threshold = 240;
const edgeThreshold = 220;

for (let i = 0; i < pixels.length; i += 4) {
  const r = pixels[i];
  const g = pixels[i + 1];
  const b = pixels[i + 2];
  
  if (r > threshold && g > threshold && b > threshold) {
    pixels[i + 3] = 0; // fully transparent
  } else if (r > edgeThreshold && g > edgeThreshold && b > edgeThreshold) {
    const brightness = (r + g + b) / 3;
    pixels[i + 3] = Math.round((255 - brightness) / (255 - edgeThreshold) * 255);
  }
}

await sharp(Buffer.from(pixels), {
  raw: { width: info.width, height: info.height, channels: 4 }
}).png().toFile(outputPath);

console.log(`Background removed. Saved to ${outputPath}`);
console.log(`Image size: ${info.width}x${info.height}`);
