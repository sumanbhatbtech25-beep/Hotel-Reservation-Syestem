const express = require('express');
const path = require('path');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const JWT_SECRET = 'hotel_secret_key_2024';

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Empty for XAMPP
    database: 'hotel_reservation'
});

db.connect(err => {
    if (err) console.log('MySQL connection error:', err.message);
    else console.log('Connected to MySQL');
});

// Middleware to verify token
const authenticate = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    
    jwt.verify(token.split(' ')[1], JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: 'Invalid token' });
        req.user = decoded;
        next();
    });
};

// AUTH ROUTES
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        db.query('INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone, role || 'user'],
            (err, result) => {
                if (err) return res.status(400).json({ error: 'Email already exists' });
                res.json({ message: 'Registration successful', userId: result.insertId });
            });
    } catch (e) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/login', (req, res) => {
    const { email, password, role } = req.body;
    
    db.query('SELECT * FROM users WHERE email = ? AND role = ?', [email, role], async (err, results) => {
        if (err || results.length === 0) return res.status(400).json({ error: 'Invalid credentials' });
        
        const user = results[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid credentials' });
        
        const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    });
});

// HOTEL ROUTES
app.get('/api/hotels', (req, res) => {
    db.query(`
        SELECT h.*, MIN(r.price_per_night) as min_price, COUNT(r.id) as total_rooms
        FROM hotels h
        LEFT JOIN rooms r ON h.id = r.hotel_id AND r.is_available = TRUE
        GROUP BY h.id
    `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.get('/api/hotels/:id', (req, res) => {
    db.query('SELECT * FROM hotels WHERE id = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results[0]);
    });
});

app.post('/api/hotels', authenticate, (req, res) => {
    if (req.user.role !== 'host') return res.status(403).json({ error: 'Only hosts can add hotels' });
    
    const { name, location, description, address, image_url } = req.body;
    db.query('INSERT INTO hotels (host_id, name, location, description, address, image_url) VALUES (?, ?, ?, ?, ?, ?)',
        [req.user.id, name, location, description, address, image_url],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Hotel added', hotelId: result.insertId });
        });
});

app.get('/api/my-hotels', authenticate, (req, res) => {
    if (req.user.role !== 'host') return res.status(403).json({ error: 'Only hosts can view their hotels' });
    
    db.query('SELECT * FROM hotels WHERE host_id = ?', [req.user.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ROOM ROUTES
app.get('/api/hotels/:id/rooms', (req, res) => {
    db.query('SELECT * FROM rooms WHERE hotel_id = ?', [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/rooms', authenticate, (req, res) => {
    if (req.user.role !== 'host') return res.status(403).json({ error: 'Only hosts can add rooms' });
    
    const { hotel_id, room_number, room_type, capacity, price_per_night, amenities } = req.body;
    db.query('INSERT INTO rooms (hotel_id, room_number, room_type, capacity, price_per_night, amenities) VALUES (?, ?, ?, ?, ?, ?)',
        [hotel_id, room_number, room_type, capacity, price_per_night, amenities],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Room added', roomId: result.insertId });
        });
});

app.put('/api/rooms/:id', authenticate, (req, res) => {
    if (req.user.role !== 'host') return res.status(403).json({ error: 'Only hosts can update rooms' });
    
    const { room_number, room_type, capacity, price_per_night, amenities, is_available } = req.body;
    db.query('UPDATE rooms SET room_number=?, room_type=?, capacity=?, price_per_night=?, amenities=?, is_available=? WHERE id=?',
        [room_number, room_type, capacity, price_per_night, amenities, is_available, req.params.id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Room updated' });
        });
});

app.delete('/api/rooms/:id', authenticate, (req, res) => {
    if (req.user.role !== 'host') return res.status(403).json({ error: 'Only hosts can delete rooms' });
    
    db.query('DELETE FROM rooms WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Room deleted' });
    });
});

// RESERVATION ROUTES
app.post('/api/reservations', authenticate, (req, res) => {
    const { hotel_id, room_id, check_in, check_out, guests } = req.body;
    
    db.query('SELECT price_per_night FROM rooms WHERE id = ?', [room_id], (err, results) => {
        if (err || results.length === 0) return res.status(400).json({ error: 'Room not found' });
        
        const pricePerNight = results[0].price_per_night;
        const checkIn = new Date(check_in);
        const checkOut = new Date(check_out);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const totalPrice = pricePerNight * nights;
        
        db.query('INSERT INTO reservations (hotel_id, room_id, user_id, check_in, check_out, guests, total_price, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [hotel_id, room_id, req.user.id, check_in, check_out, guests, totalPrice, 'confirmed'],
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                
                db.query('UPDATE rooms SET is_available = FALSE WHERE id = ?', [room_id]);
                res.json({ message: 'Reservation confirmed', reservationId: result.insertId, totalPrice, nights });
            });
    });
});

app.get('/api/my-reservations', authenticate, (req, res) => {
    if (req.user.role === 'host') {
        db.query(`
            SELECT r.*, h.name as hotel_name, h.location, rm.room_number, rm.room_type
            FROM reservations r
            JOIN hotels h ON r.hotel_id = h.id
            JOIN rooms rm ON r.room_id = rm.id
            WHERE h.host_id = ?
        `, [req.user.id], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    } else {
        db.query(`
            SELECT r.*, h.name as hotel_name, h.location, rm.room_number, rm.room_type
            FROM reservations r
            JOIN hotels h ON r.hotel_id = h.id
            JOIN rooms rm ON r.room_id = rm.id
            WHERE r.user_id = ?
        `, [req.user.id], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(8080, () => console.log('Server running on port 8080'));