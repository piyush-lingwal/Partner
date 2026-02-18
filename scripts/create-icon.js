/**
 * Creates a properly padded 1024x1024 app icon from welcome-Logo.png
 * The logo is centered with ~20% margin on each side so it won't get
 * cropped by Android's circular/squircle adaptive icon mask.
 *
 * Usage: node scripts/create-icon.js
 * Requires: npm install sharp (one-time)
 */

const sharp = require('sharp');
const path = require('path');

const INPUT = path.join(__dirname, '..', 'assets', 'images', 'welcome-Logo.png');
const OUTPUT = path.join(__dirname, '..', 'assets', 'images', 'app-icon.png');
const SIZE = 1024;
const LOGO_SIZE = Math.round(SIZE * 0.65); // 65% of total — leaves ~17.5% margin each side

async function main() {
    // Resize logo to fit within the safe zone
    const logo = await sharp(INPUT)
        .resize(LOGO_SIZE, LOGO_SIZE, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
        .toBuffer();

    // Place centered on a white 1024x1024 canvas
    await sharp({
        create: {
            width: SIZE,
            height: SIZE,
            channels: 4,
            background: { r: 255, g: 255, b: 255, alpha: 1 },
        },
    })
        .composite([{
            input: logo,
            left: Math.round((SIZE - LOGO_SIZE) / 2),
            top: Math.round((SIZE - LOGO_SIZE) / 2),
        }])
        .png()
        .toFile(OUTPUT);

    console.log(`✅ Created ${SIZE}x${SIZE} icon at: ${OUTPUT}`);
}

main().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
});
