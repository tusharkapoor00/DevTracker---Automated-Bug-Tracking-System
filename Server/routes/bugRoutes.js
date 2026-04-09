const express = require('express');
const router = express.Router();
const Bug = require('../models/Bug'); // Import our Bug model
const auth = require('../middleware/auth');

// @route   POST /api/bugs
// @desc    Report a new bug
router.post('/', auth, async (req, res) => {
    try {
        // Create a new bug using the data sent in the request body
        const newBug = new Bug({
            title: req.body.title,
            description: req.body.description,
            severity: req.body.severity,
            reportedBy: req.body.reportedBy // For now, we manually type a name
        });

        // Save it to MongoDB
        const savedBug = await newBug.save();
        res.status(201).json(savedBug);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   GET /api/bugs
// @desc    Get all bugs
router.get('/', auth, async (req, res) => {
    try {
        const bugs = await Bug.find();
        res.json(bugs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   DELETE /api/bugs/:id
// @desc    Delete a bug report
router.delete('/:id', auth, async (req, res) => {
    try {
        if (req.user.role !== 'Admin') {
            return res.status(403).json({ msg: "Admin access required" });
        }

        // Use findByIdAndDelete and store the result
        const deletedBug = await Bug.findByIdAndDelete(req.params.id);

        if (!deletedBug) {
            // If deletedBug is null, it means that ID doesn't exist in MongoDB
            return res.status(404).json({ msg: "Bug not found in database" });
        }

        res.json({ msg: "Bug deleted successfully" });
    } catch (err) {
        res.status(500).json({ msg: "Server error during deletion" });
    }
});

module.exports = router;

// @route   PATCH /api/bugs/:id
// @desc    Update bug status
router.patch('/:id', auth, async (req, res) => {
    try {
        const { status } = req.body;

        // findByIdAndUpdate needs 3 things: The ID, the Data, and the Options
        const updatedBug = await Bug.findByIdAndUpdate(
            req.params.id, 
            { status }, 
            { new: true, runValidators: true } // 'new: true' returns the updated document
        );

        if (!updatedBug) {
            return res.status(404).json({ msg: "Bug not found" });
        }

        res.json(updatedBug);
    } catch (err) {
        res.status(500).json({ msg: "Update failed" });
    }
});