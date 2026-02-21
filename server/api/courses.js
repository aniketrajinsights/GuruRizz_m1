const express = require('express');
const router = express.Router();
const db = require('../config/db'); 

// ROUTE: Add a new course
// Endpoint: POST http://localhost:3000/api/courses/add
router.post('/add', async (req, res) => {
    const { institute_id, name, fees } = req.body;

    // Validation
    if (!institute_id || !name || !fees) {
        return res.status(400).json({ error: 'Please provide all course details' });
    }

    try {
        // Insert into the database
        await db.query(
            'INSERT INTO courses (institute_id, name, fees) VALUES (?, ?, ?)',
            [institute_id, name, fees]
        );
        
        res.json({ success: true, message: 'Course added successfully!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error while adding course' });
    }
});

// ROUTE: Fetch all courses for a specific institute
// Endpoint: GET http://localhost:3000/api/courses/:institute_id
router.get('/:institute_id', async (req, res) => {
    try {
        // req.params pulls the ID from the URL
        const instituteId = req.params.institute_id; 
        
        const [courses] = await db.query(
            'SELECT * FROM courses WHERE institute_id = ?',
            [instituteId]
        );
        
        res.json(courses); // Send the list of courses back to the frontend
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
});

module.exports = router;