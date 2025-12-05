const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

try {
    const fsckOutput = execSync('git fsck --lost-found', { encoding: 'utf8' });
    const blobHashes = fsckOutput.split('\n')
        .filter(line => line.includes('dangling blob'))
        .map(line => line.split(' ')[2]);

    console.log(`Scanning ${blobHashes.length} blobs for upload middleware...`);

    let found = false;
    blobHashes.forEach(hash => {
        if (found) return;
        try {
            const content = execSync(`git cat-file -p ${hash}`, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 10 });

            if (content.includes("require('multer')") && content.includes("diskStorage")) {
                const target = 'server/src/middleware/upload.js';
                // ensure dir
                if (!fs.existsSync('server/src/middleware')) fs.mkdirSync('server/src/middleware', { recursive: true });
                fs.writeFileSync(target, content);
                console.log(`Restored ${target} from ${hash}`);
                found = true;
            }
        } catch (e) { }
    });

    if (!found) console.log('Upload middleware not found.');

} catch (e) {
    console.error('Error:', e.message);
}
