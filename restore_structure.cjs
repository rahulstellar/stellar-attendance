const fs = require('fs');
const path = require('path');

const restoredDir = 'restored_files';
const targetDir = 'server/src';
const dirs = ['models', 'routes', 'controllers', 'config', 'middleware'];

// Ensure target dirs exist
dirs.forEach(dir => {
    fs.mkdirSync(path.join(targetDir, dir), { recursive: true });
});

const map = {
    'models/User.js': 'models/User.js',
    'models/Attendance.js': 'models/Attendance.js',
    'routes/auth.js': 'routes/auth.js',
    'server.js': 'server.js',
    'config/db.js': 'config/database.js',

    // Mapped Blobs
    'blob_08f79dd23af074496f12b580a10a1fbaee05a56a.js': 'models/Notice.js',
    'blob_06c5f424d8bf035ed7ca78a5e768375b3cd4d4f9.js': 'models/Request.js',
    'blob_6e4427ae48a4d444894f11a61f2ab6e6154f2506.js': 'routes/users.js',
    'blob_911a409fb8ee3514dc7621dd52351aad747e9d2d.js': 'routes/attendance.js',
    'blob_2c55641a047c51bbc2f0aa0ed2d2d16b24b84914.js': 'routes/requests.js',
    'blob_5a676cac6d57ad03d5d2a5fd99f25399e5dc37e5.js': 'routes/notices.js',
    'blob_8af55456da14bd4cd5879fe64fb59f2ec3ca7616.js': 'controllers/userController.js',
    'blob_443a3498de36e0fa80124404a224e119857005c5.js': 'controllers/authController.js',
    'blob_998228a75adda4167f72f221e0060d7c6e4de534.js': 'controllers/attendanceController.js',
    'blob_0c88dc69f5e6d1f93f49be5e305aa7698a6f4b40.js': 'controllers/requestController.js',
    'blob_b68276c8a17ee97f9c785ec06156b2882e2ad1be.js': 'controllers/noticeController.js',
    'blob_4ee499466406ba65268ff316afccbacac7af5490.js': 'middleware/auth.js'
};

Object.entries(map).forEach(([src, dest]) => {
    const srcPath = path.join(restoredDir, src);
    const destPath = path.join(targetDir, dest);
    if (fs.existsSync(srcPath)) {
        fs.renameSync(srcPath, destPath);
        console.log(`Moved ${src} -> ${dest}`);
    } else {
        console.log(`Source not found: ${src}`);
    }
});
