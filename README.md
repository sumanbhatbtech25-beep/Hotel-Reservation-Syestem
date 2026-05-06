# Smart Hotel Reservation System

A hotel booking platform similar to BookMyShow built with Node.js, MySQL, and vanilla JavaScript.

## Features

- **Dual Login System**: Separate login for Hotel Owners (Host) and Guests (Users)
- **Hotel Management**: Hosts can add hotels with details
- **Room Management**: Add/manage rooms per hotel with different types and pricing
- **Hotel Browsing**: Search and filter hotels by location and price
- **Booking System**: Select room, choose dates, enter guest details
- **Confirmation**: Get booking confirmation code

## Project Structure

```
newresevation/
├── database.sql          # MySQL database schema
├── server.js            # Node.js backend API
├── package.json         # Dependencies
├── README.md          # This file
├── index.html         # Main landing page
├── auth.html         # Login/Register
├── hotel-management.html  # Host dashboard
├── hotels.html       # Hotel listing
├── hotel-details.html  # Room selection
├── customer-details.html  # Guest info
└── booking-confirmation.html  # Success
```

## Quick Start (Demo Mode)

The frontend works without backend using localStorage:

1. Open `index.html` in any browser
2. Browse hotels and make bookings
3. Data stored in browser localStorage

## Setup with MySQL Backend

### Prerequisites

- Node.js (v14+)
- MySQL (v5.7+)

### Step 1: MySQL Setup

1. Open MySQL Workbench or terminal
2. Create database:
   ```sql
   CREATE DATABASE hotel_reservation;
   ```
3. Run `database.sql`:
   ```bash
   mysql -u root -p hotel_reservation < database.sql
   ```

### Step 2: Install Dependencies

```bash
cd newresevation
npm install
```

### Step 3: Configure MySQL Password

Edit `server.js` line 14-17:
```javascript
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'YOUR_PASSWORD',  // Change this
    database: 'hotel_reservation'
});
```

### Step 4: Start Server

```bash
npm start
```

Server runs on `http://localhost:8080`

### Step 5: Open in Browser

Navigate to `http://localhost:8080` (if serving) or open `index.html` directly

## Demo Accounts

After running database.sql:

- **Host**: host@hotel.com / password123
- **User**: user@hotel.com / password123

## API Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | /api/register | Register user |
| POST | /api/login | Login |
| GET | /api/hotels | List all hotels |
| POST | /api/hotels | Add hotel (host) |
| GET | /api/hotels/:id/rooms | List hotel rooms |
| POST | /api/rooms | Add room (host) |
| POST | /api/reservations | Make reservation |

## Booking Flow

1. **Home** - Search hotels by location/dates
2. **Hotels** - Browse available hotels
3. **Details** - Select room type
4. **Guest Details** - Enter name, email, phone
5. **Confirmation** - Get booking code

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Node.js, Express
- **Database**: MySQL
- **Authentication**: JWT, bcrypt

## Screenshots

- Dark theme landing page with red accent (BookMyShow style)
- Hotel cards with ratings and prices
- Step-by-step booking flow
- Booking confirmation with code

## Troubleshooting

**MySQL connection error:**
- Check MySQL is running
- Verify password in server.js

**API not responding:**
- Ensure server.js is running on port 3000
- Check console for errors

**Data not saving:**
- Browser may be blocking localStorage
- Check privacy settings

## License

MIT