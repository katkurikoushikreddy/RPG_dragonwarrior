// --- Imports ---
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

// --- Basic Setup ---
const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-super-secret-key-that-is-long-and-secure'; // Change this in a real project!

// --- Database Setup ---
const adapter = new FileSync('db.json');
const db = low(adapter);
db.defaults({ users: [] }).write(); // Set default structure if db.json is empty

// --- Middleware ---
app.use(cors()); // Allow requests from our frontend
app.use(express.json()); // Allow server to accept JSON data in requests

// Middleware to protect routes
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <TOKEN>

    if (token == null) return res.sendStatus(401); // No token, unauthorized

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403); // Token is invalid
        req.user = user;
        next();
    });
};

// --- API Endpoints ---

// [POST] /api/auth/register - Register a new user
app.post('/api/auth/register', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required.' });
    }

    const existingUser = db.get('users').find({ username }).value();
    if (existingUser) {
        return res.status(400).json({ message: 'Username already exists.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = {
        username,
        password: hashedPassword,
        gameState: null // Start with no saved game
    };

    db.get('users').push(newUser).write();
    res.status(201).json({ message: 'User registered successfully!' });
});

// [POST] /api/auth/login - Login a user
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = db.get('users').find({ username }).value();

    if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // User is valid, create a JWT
    const accessToken = jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ accessToken });
});

// [POST] /api/game/save - Save the game state (Protected Route)
app.post('/api/game/save', authenticateToken, (req, res) => {
    const { gameState } = req.body;
    db.get('users')
      .find({ username: req.user.username })
      .assign({ gameState })
      .write();
    
    res.json({ message: 'Game saved successfully!' });
});

// [GET] /api/game/load - Load the game state (Protected Route)
app.get('/api/game/load', authenticateToken, (req, res) => {
    const user = db.get('users').find({ username: req.user.username }).value();
    if (user && user.gameState) {
        res.json({ gameState: user.gameState });
    } else {
        res.status(404).json({ message: 'No saved game found.' });
    }
});

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});