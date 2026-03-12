const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Serve static files from current directory

// Endpoint to save user data
app.post('/api/users', (req, res) => {
    const newUser = req.body;

    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        let users = [];
        if (!err && data) {
            try {
                users = JSON.parse(data);
                // Handle if the file content isn't an array (e.g. initially empty or object)
                if (!Array.isArray(users)) {
                    users = [users];
                }
            } catch (e) {
                console.error("Error parsing JSON:", e);
                // If parse fails, start fresh
                users = [];
            }
        }

        // Add timestamp
        newUser.createdAt = new Date().toISOString();
        users.push(newUser);

        fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2), (err) => {
            if (err) {
                console.error("Error writing file:", err);
                return res.status(500).json({ error: 'Failed to save data' });
            }
            res.json({ message: 'User data saved successfully!', user: newUser });
        });
    });
});

// Endpoint to get users (for admin/verification)
app.get('/api/users', (req, res) => {
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read data' });
        }
        res.setHeader('Content-Type', 'application/json');
        res.send(data || '[]');
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
