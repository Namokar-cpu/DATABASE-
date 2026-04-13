const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve the frontend from 'public' directory

// A generic function to wrap async route handlers
const asyncHandler = fn => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(err => {
        console.error(err);
        res.status(500).json({ error: err.message });
    });
};

const tables = [
    { name: 'officer', pk: 'officer_id' },
    { name: 'owner', pk: 'owner_id' },
    { name: 'vehicle', pk: 'vehicle_id' },
    { name: 'vehicle_registration', pk: 'registration_id' },
    { name: 'driving_license', pk: 'license_number' },
    { name: 'driving_test', pk: 'test_id' },
    { name: 'challan', pk: 'challan_id' },
    { name: 'payment', pk: 'payment_id' }
];

// Health check endpoint
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// LOGIN Endpoint
app.post('/api/login', asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }
    const [rows] = await db.query('SELECT * FROM officer WHERE username = ? AND password = ?', [username, password]);
    if (rows.length === 0) {
        return res.status(401).json({ error: 'Invalid username or password' });
    }
    // Returns the officer details without the password via simple destructuring/assignment
    const { password: _, ...officerProfile } = rows[0];
    res.json({ success: true, officer: officerProfile });
}));

// Generate generic CRUD routes for all tables
tables.forEach(({ name, pk }) => {
    // GET all
    app.get(`/api/${name}`, asyncHandler(async (req, res) => {
        const [rows] = await db.query(`SELECT * FROM ${name}`);
        res.json(rows);
    }));

    // GET one
    app.get(`/api/${name}/:id`, asyncHandler(async (req, res) => {
        const [rows] = await db.query(`SELECT * FROM ${name} WHERE ${pk} = ?`, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
        res.json(rows[0]);
    }));

    // CREATE
    app.post(`/api/${name}`, asyncHandler(async (req, res) => {
        const keys = Object.keys(req.body);
        const values = Object.values(req.body);
        if (keys.length === 0) return res.status(400).json({ error: 'No data provided' });

        const placeholders = keys.map(() => '?').join(',');
        const query = `INSERT INTO ${name} (${keys.join(',')}) VALUES (${placeholders})`;

        const [result] = await db.query(query, values);
        
        let newId = req.body[pk] || result.insertId;
        res.status(201).json({ success: true, insertedId: newId });
    }));

    // UPDATE
    app.put(`/api/${name}/:id`, asyncHandler(async (req, res) => {
        const keys = Object.keys(req.body);
        const values = Object.values(req.body);
        if (keys.length === 0) return res.status(400).json({ error: 'No data provided' });

        const setClause = keys.map(k => `${k} = ?`).join(', ');
        const query = `UPDATE ${name} SET ${setClause} WHERE ${pk} = ?`;

        const [result] = await db.query(query, [...values, req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
        res.json({ success: true });
    }));

    // DELETE
    app.delete(`/api/${name}/:id`, asyncHandler(async (req, res) => {
        const query = `DELETE FROM ${name} WHERE ${pk} = ?`;
        const [result] = await db.query(query, [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
        res.json({ success: true });
    }));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
