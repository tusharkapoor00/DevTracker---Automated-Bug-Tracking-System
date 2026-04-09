require('dotenv').config(); // 1. Load environment variables
const express = require('express');
const connectDB = require('./config/db.js'); // 2. Import connection logic

// 2. Initialize the Express application
const app = express();

// 3. Connect to Database
connectDB();

app.use(express.json()); // Middleware to let Express read JSON from requests

// 3. Define a Port (The "door" the server listens through)
const PORT = 5000;

// 4. Create a basic route to test if the server works
app.get('/', (req, res) => {
    res.send("Bug Tracker Server is running!");
});

// 5. Start the server
app.listen(PORT, () => {
    console.log(`Server is sprinting on port ${PORT}`);
});

const cors = require('cors');
app.use(cors()); // Put this above your routes!

// ... existing imports
const bugRoutes = require('./routes/bugRoutes');

// ... after connectDB() and app.use(express.json())
app.use('/api/bugs', bugRoutes);

const userRoutes = require('./routes/userRoutes');
// ... after your bugRoutes
app.use('/api/users', userRoutes);