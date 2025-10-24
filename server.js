// server.js
// להרצה: npm start (לאחר npm install)

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json()); // מאפשר קבלת JSON בבקשות POST
app.use(express.static(__dirname)); // משרת קבצים סטטיים (index.html, app.js, style.css)

// --- דמו נתונים (משתמשים זמניים) ---
const demoUsers = {
    admin: { username: 'admin', password: '667788', role: 'admin', name: 'מנהל המערכת' },
    restaurant1: { username: 'restaurant1', password: 'rest123', role: 'restaurant', name: 'פיצה דומינו' },
    courier1: { username: 'courier1', password: 'courier123', role: 'courier', name: 'דני שליח' }
};

// --- API ENDPOINT: התחברות ---
app.post('/api/login', (req, res) => {
    const { username, password, role } = req.body;

    const u = Object.values(demoUsers).find(x => x.username === username);

    // אימות: משתמש קיים, סיסמה נכונה ותפקיד תואם
    if (!u || u.password !== password || u.role !== role) {
        return res.status(401).json({ ok: false, message: 'שם משתמש/סיסמה או תפקיד שגויים' });
    }

    // הצלחה
    const userWithoutPassword = { username: u.username, role: u.role, name: u.name };
    return res.status(200).json({ ok: true, user: userWithoutPassword });
});


// --- SOCKET.IO ---
io.on('connection', (socket) => {
    console.log('משתמש התחבר ל-Socket.IO');
});


// --- הרצת השרת ---
server.listen(PORT, () => {
    console.log(`Server listening on ${PORT}`);
});