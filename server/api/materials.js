const express = require('express');
const router = express.Router();
const db = require('../config/db');
const multer = require('multer');
const path = require('path');

// 1. Configure Multer (The Mailroom Clerk)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Tell multer where to save the files
        cb(null, path.join(__dirname, '../../public/uploads/'));
    },
    filename: (req, file, cb) => {
        // Give the file a unique name using the current timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// Initialize multer
const upload = multer({ storage: storage });

// ROUTE 1: Upload a File OR Link
// Endpoint: POST http://localhost:3000/api/materials/upload
// Note: We use upload.single('materialFile') to catch the file from the frontend
router.post('/upload', upload.single('materialFile'), async (req, res) => {
    try {
        const { course_id, title, type, linkUrl } = req.body;

        if (!course_id || !title || !type) {
            return res.status(400).json({ error: 'Please provide all required fields.' });
        }

        let filePath = '';

        // If it's a link, save the URL. If it's a file, save the new filename!
        if (type === 'link') {
            if (!linkUrl) return res.status(400).json({ error: 'Please provide the link URL.' });
            filePath = linkUrl;
        } else if (type === 'file') {
            if (!req.file) return res.status(400).json({ error: 'Please select a file to upload.' });
            // We just save the filename. The frontend will know to look in the /uploads/ folder.
            filePath = req.file.filename; 
        }

        // Save to Database
        await db.query(
            'INSERT INTO study_materials (course_id, title, type, file_path) VALUES (?, ?, ?, ?)',
            [course_id, title, type, filePath]
        );

        res.json({ success: true, message: 'Material uploaded successfully!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during upload.' });
    }
});

// ROUTE 2: Get materials for a specific course
// Endpoint: GET http://localhost:3000/api/materials/:course_id
router.get('/:course_id', async (req, res) => {
    try {
        const [materials] = await db.query(
            'SELECT * FROM study_materials WHERE course_id = ? ORDER BY upload_date DESC',
            [req.params.course_id]
        );
        res.json(materials);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch materials.' });
    }
});

module.exports = router;