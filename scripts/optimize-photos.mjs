import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const MEMORIES_DIR = path.resolve('public', 'memories');
const BACKUP_DIR = path.resolve('raw-memories-backup', String(Date.now()));
const VALID_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_DIMENSION = 768;
const MAX_BYTES = 150 * 1024;

async function compressUnderLimit(inputBuffer) {
    let quality = 82;
    let output;

    while (quality >= 34) {
        output = await sharp(inputBuffer)
            .rotate() // Fix phone portrait EXIF orientation
            .resize({
                width: MAX_DIMENSION,
                height: MAX_DIMENSION,
                fit: 'inside',
                withoutEnlargement: true,
            })
            .webp({ quality, effort: 5 })
            .toBuffer();

        if (output.length <= MAX_BYTES) break;
        quality -= 6;
    }

    return { output, quality };
}

async function run() {
    const entries = await fs.readdir(MEMORIES_DIR);
    const files = entries
        .filter((file) => VALID_EXT.has(path.extname(file).toLowerCase()))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

    if (files.length === 0) {
        console.log('No JPG/PNG/WebP photos found in public/memories/');
        return;
    }

    await fs.mkdir(BACKUP_DIR, { recursive: true });

    // Move originals to backup first to prevent filename collisions
    for (const file of files) {
        await fs.rename(path.join(MEMORIES_DIR, file), path.join(BACKUP_DIR, file));
    }

    for (let i = 0; i < files.length; i++) {
        const srcPath = path.join(BACKUP_DIR, files[i]);
        const outName = `${String(i + 1).padStart(2, '0')}.webp`;
        const outPath = path.join(MEMORIES_DIR, outName);

        const inputBuffer = await fs.readFile(srcPath);
        const { output, quality } = await compressUnderLimit(inputBuffer);
        await fs.writeFile(outPath, output);

        const kb = (output.length / 1024).toFixed(1);
        console.log(`${files[i]}  ->  ${outName}  (${kb} KB, q=${quality})`);
    }

    console.log(`\nDone! ${files.length} optimized photos saved to public/memories/`);
    console.log(`Originals safely backed up in: ${BACKUP_DIR}`);
}

run().catch((err) => {
    console.error('Optimization failed:', err);
    process.exit(1);
});
