const express = require('express');
const router = express.Router();

const { connectDatabase, saveDatabase } = require('../database');

// CREATE RECORD
router.post('/', async (req, res) => {
    try {
        const { name, email, course } = req.body;

        if (!name || !email || !course) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const db = await connectDatabase();

        const stmt = db.prepare(
            'INSERT INTO records (name, email, course) VALUES (?, ?, ?)'
        );

        stmt.run([name, email, course]);
        stmt.free();

        const id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];

        saveDatabase();

        res.status(201).json({
            message: 'Record created successfully',
            id: id
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// READ ALL RECORDS
router.get('/', async (req, res) => {
    try {
        const db = await connectDatabase();
        const result = db.exec('SELECT * FROM records');

        const records = result.length
            ? result[0].values.map(row => ({
                id: row[0],
                name: row[1],
                email: row[2],
                course: row[3],
                created_at: row[4]
            }))
            : [];

        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// READ ONE RECORD
router.get('/:id', async (req, res) => {
    try {
        const db = await connectDatabase();
        const stmt = db.prepare('SELECT * FROM records WHERE id = ?');

        stmt.bind([req.params.id]);

        let record = null;

        if (stmt.step()) {
            record = stmt.getAsObject();
        }

        stmt.free();

        if (!record) {
            return res.status(404).json({
                message: 'Record not found'
            });
        }

        res.json(record);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE RECORD
router.put('/:id', async (req, res) => {
    try {
        const { name, email, course } = req.body;

        if (!name || !email || !course) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const db = await connectDatabase();

        const stmt = db.prepare(
            'UPDATE records SET name=?, email=?, course=? WHERE id=?'
        );

        stmt.run([name, email, course, req.params.id]);
        stmt.free();

        saveDatabase();

        res.json({ message: 'Record updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE RECORD
router.delete('/:id', async (req, res) => {
    try {
        const db = await connectDatabase();

        const stmt = db.prepare('DELETE FROM records WHERE id=?');
        stmt.run([req.params.id]);
        stmt.free();

        saveDatabase();

        res.json({ message: 'Record deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;