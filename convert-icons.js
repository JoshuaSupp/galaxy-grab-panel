const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, 'src/assets/icons');

const filesToConvert = [
    'bet01.png',
    'cash-money.png',
    'cashout03.png',
    'cashoutbags.png',
    'galaxygrabicon.png',
    'mult021.png'
];

async function convertIcons() {
    for (const file of filesToConvert) {
        const inputPath = path.join(iconsDir, file);
        const outputPath = path.join(iconsDir, file.replace('.png', '.webp'));

        if (fs.existsSync(inputPath)) {
            try {
                await sharp(inputPath)
                    .toFile(outputPath);
                console.log(`Converted ${file} to WebP`);
                
                // Remove the original png file
                fs.unlinkSync(inputPath);
                console.log(`Removed ${file}`);
            } catch (err) {
                console.error(`Error converting ${file}:`, err);
            }
        } else {
            console.log(`File not found: ${file}`);
        }
    }
}

convertIcons();