/**
 * Compress all PNG/JPG images in assets/images to reduce APK size.
 * Skips images already under 50KB.
 * Usage: node scripts/compress-images.js
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'assets', 'images');
const MIN_SIZE = 50 * 1024; // skip files under 50KB

async function compress() {
    const files = fs.readdirSync(DIR).filter(f => /\.(png|jpg|jpeg)$/i.test(f));
    let totalSaved = 0;

    for (const file of files) {
        const filePath = path.join(DIR, file);
        const origSize = fs.statSync(filePath).size;

        if (origSize < MIN_SIZE) {
            console.log(`  SKIP  ${file} (${Math.round(origSize / 1024)}KB — already small)`);
            continue;
        }

        const ext = path.extname(file).toLowerCase();
        const buf = fs.readFileSync(filePath);

        let compressed;
        if (ext === '.jpg' || ext === '.jpeg') {
            compressed = await sharp(buf).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
        } else {
            compressed = await sharp(buf).png({ quality: 80, compressionLevel: 9, effort: 10 }).toBuffer();
        }

        const saved = origSize - compressed.length;
        if (saved > 0) {
            fs.writeFileSync(filePath, compressed);
            totalSaved += saved;
            console.log(`  ✅  ${file}: ${Math.round(origSize / 1024)}KB → ${Math.round(compressed.length / 1024)}KB (saved ${Math.round(saved / 1024)}KB)`);
        } else {
            console.log(`  —  ${file}: already optimal (${Math.round(origSize / 1024)}KB)`);
        }
    }

    console.log(`\n🎉 Total saved: ${Math.round(totalSaved / 1024)}KB`);
}

compress().catch(e => { console.error(e); process.exit(1); });
