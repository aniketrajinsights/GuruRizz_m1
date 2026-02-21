const fs = require('fs');
const path = require('path');

// Go up one level to the main project root (so we don't build inside 'server')
const rootDir = path.join(__dirname, '..'); 

const structure = {
    folders: [
        'public/assets/css',
        'public/assets/js',
        'public/assets/images',
        'public/uploads',
        'public/auth',
        'public/portals/admin',
        'public/portals/student',
        'public/portals/parent',
        'server/config',
        'server/api',
        'server/services',
        'database'
    ],
    files: [
        // Frontend Files
        { path: 'public/index.html', content: '' },
        { path: 'public/assets/css/style.css', content: '/* Global Styles */' },
        { path: 'public/assets/js/main.js', content: '// Global Scripts' },
        { path: 'public/auth/login.html', content: '' },
        { path: 'public/portals/admin/dashboard.html', content: '' },
        { path: 'public/portals/student/dashboard.html', content: '' },
        
        // Backend Files
        { path: 'server/server.js', content: '// Main Node Server Entry Point' },
        { path: 'server/config/db.js', content: '// Database Connection' },
        { path: 'server/api/auth.js', content: '// Authentication Routes' },
        { path: 'database/schema.sql', content: '-- MySQL Tables Definition' }
    ]
};

// Create Folders
structure.folders.forEach(dir => {
    const fullPath = path.join(rootDir, dir);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
        console.log(`📂 Created: ${dir}`);
    }
});

// Create Files
structure.files.forEach(file => {
    const fullPath = path.join(rootDir, file.path);
    if (!fs.existsSync(fullPath)) {
        fs.writeFileSync(fullPath, file.content);
        console.log(`📄 Created: ${file.path}`);
    }
});

console.log('\n✅ Project Structure Ready!');