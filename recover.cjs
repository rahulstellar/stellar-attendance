const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const restoredDir = 'restored_files';
if (!fs.existsSync(restoredDir)) fs.mkdirSync(restoredDir);

try {
    const fsckOutput = execSync('git fsck --lost-found', { encoding: 'utf8' });
    const blobHashes = fsckOutput.split('\n')
        .filter(line => line.includes('dangling blob'))
        .map(line => line.split(' ')[2]);

    console.log(`Found ${blobHashes.length} blobs.`);

    blobHashes.forEach(hash => {
        try {
            const content = execSync(`git cat-file -p ${hash}`, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 10 });

            // Heuristics
            let filename = `blob_${hash}.js`;

            if (content.includes('express = require(\'express\')') && content.includes('app.listen')) {
                filename = 'server.js';
            } else if (content.includes('mongoose.model(\'User\'')) {
                filename = 'models/User.js';
            } else if (content.includes('mongoose.model(\'Attendance\'')) {
                filename = 'models/Attendance.js';
            } else if (content.includes('mongoose.model(\'Leave\'')) { // Guessing
                filename = 'models/Leave.js';
            } else if (content.includes('router.post(\'/login\'')) {
                filename = 'routes/auth.js';
            } else if (content.includes('router.get(\'/attendance\'')) { // Guessing
                filename = 'routes/attendance.js';
            } else if (content.includes('mongoose.connect')) {
                filename = 'config/db.js';
            }

            // Write to file
            const filePath = path.join(restoredDir, filename);
            // Ensure dir exists if filename has path
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

            fs.writeFileSync(filePath, content);
            console.log(`Restored: ${filename} (${hash})`);
        } catch (e) {
            console.error(`Error reading blob ${hash}: ${e.message}`);
        }
    });

} catch (e) {
    console.error('Error running fsck:', e);
}
