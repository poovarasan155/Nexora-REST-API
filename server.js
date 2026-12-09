const express = require('express');
const { connectDatabase } = require('./database');

const app = express();

app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.send('Internship REST API is Running Successfully!');
});

// Records API
app.use('/api/records', require('./routes/records'));

// Start server
const PORT = 3000;

async function startServer() {
    try {
        await connectDatabase();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Database connection failed:', error);
    }
}

startServer();