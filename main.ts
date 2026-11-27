// Delivers the pre-rendered newspaper front page to the output directory.
//
// The page image (entry.png) already exists in this repo; this file only
// ferries it to $MAKEFUN_OUTPUT_DIR/entry.png and confirms the delivered
// file is identical to the source. It deliberately depends on nothing but
// the Node standard library, so it runs in a bare environment with no
// package installation step.

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_FILE_BYTES = 1024 * 1024;
const PAGE_WIDTH = 1024;
const PAGE_HEIGHT = 1024;

// Magic bytes that open every PNG file.
const PNG_HEADER = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function die(reason) {
  console.error(`error: ${reason}`);
  process.exit(1);
}

function hashOf(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

// Reads the image sitting next to this script. Dies with a plain message
// when the file is absent instead of letting Node throw a stack trace.
function loadSourceImage() {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const imagePath = join(scriptDir, "entry.png");
  if (!existsSync(imagePath)) {
    die(`no entry.png found next to main.ts (looked in ${scriptDir})`);
  }
  return { imagePath, bytes: readFileSync(imagePath) };
}

// Confirms the bytes really are a 1024x1024 PNG under the size cap.
// PNG layout: 8 signature bytes, 4-byte length, "IHDR", then width and
// height as big-endian 32-bit numbers at offsets 16 and 20.
function checkImage(bytes) {
  if (bytes.length < 33) {
    die("entry.png is too small to be a valid PNG");
  }
  if (!bytes.subarray(0, 8).equals(PNG_HEADER)) {
    die("entry.png lacks the PNG magic bytes");
  }
  if (bytes.toString("ascii", 12, 16) !== "IHDR") {
    die("entry.png has no IHDR chunk at the expected offset");
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== PAGE_WIDTH || height !== PAGE_HEIGHT) {
    die(`entry.png measures ${width}x${height}, expected ${PAGE_WIDTH}x${PAGE_HEIGHT}`);
  }
  if (bytes.length > MAX_FILE_BYTES) {
    die(`entry.png is ${bytes.length} bytes, exceeding the 1 MiB limit`);
  }
}

function main() {
  const { imagePath, bytes } = loadSourceImage();
  checkImage(bytes);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const outputPath = join(outputDir, "entry.png");
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(imagePath, outputPath);

  const written = readFileSync(outputPath);
  const before = hashOf(bytes);
  const after = hashOf(written);
  if (before !== after) {
    die(`output hash ${after} does not match source hash ${before}`);
  }

  console.log(`wrote ${outputPath} (${written.length} bytes, sha256 ${after})`);
}

main();
