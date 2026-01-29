const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src/assets/icons/avatars');

if (!fs.existsSync(directoryPath)) {
    console.error('Directory not found:', directoryPath);
    process.exit(1);
}

fs.readdir(directoryPath, (err, files) => {
    if (err) {
        return console.log('Unable to scan directory: ' + err);
    }

    files.forEach((file) => {
        if (path.extname(file).toLowerCase() === '.jpg') {
            const inputPath = path.join(directoryPath, file);
            const outputPath = path.join(directoryPath, path.basename(file, '.jpg') + '.webp');

            sharp(inputPath)
                .toFile(outputPath)
                .then(() => {
                    console.log(`Converted: ${file} -> ${path.basename(outputPath)}`);
                    // Optional: Delete original file
                    fs.unlink(inputPath, (err) => {
                        if (err) console.error(`Error deleting ${file}:`, err);
                        else console.log(`Deleted original: ${file}`);
                    });
                })
                .catch((err) => {
                    console.error(`Error converting ${file}:`, err);
                });
        }
    });
});
