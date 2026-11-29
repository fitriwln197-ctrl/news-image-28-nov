// Copy the entry image (a JPEG named entry.png) to the output directory.
//
// The program reads entry.png from the repository, checks it is a PNG or
// JPEG by its magic bytes and at most 1 MiB, writes it to the output
// directory as entry.png, then re-reads the output and compares it
// byte-for-byte with the input, throwing on any mismatch.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1_048_576;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const input = readFileSync(new URL("./entry.png", import.meta.url));

const isPng = input[0] === 0x89 && input[1] === 0x50 && input[2] === 0x4e && input[3] === 0x47;
const isJpeg = input[0] === 0xff && input[1] === 0xd8 && input[2] === 0xff;
if (!isPng && !isJpeg) {
  throw new Error("entry.png is neither a PNG nor a JPEG (bad magic bytes)");
}
// A whole image runs through to its end marker: FF D9 for a JPEG.
if (isJpeg && !(input[input.length - 2] === 0xff && input[input.length - 1] === 0xd9)) {
  throw new Error("entry.png is a truncated JPEG (no FF D9 end marker)");
}
if (input.length > MAX_BYTES) {
  throw new Error(`entry.png is ${input.length} bytes, over the 1 MiB limit`);
}

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.png");
writeFileSync(outPath, input);

const written = readFileSync(outPath);
if (!written.equals(input)) {
  throw new Error("output entry.png does not match the input byte-for-byte");
}
