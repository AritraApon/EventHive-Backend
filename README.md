# 🎉 EventHive
### Event & Ticket Booking Platform API

A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

## 🔗 Live Links
- **Live API URL:** [https://event-hive-backend-mocha.vercel.app/](https://event-hive-backend-mocha.vercel.app/)
- **GitHub Repository:** [https://github.com/AritraApon/EventHive-Backend](https://github.com/AritraApon/EventHive-Backend)
- **Interview Video:** [Google Drive Link](https://drive.google.com/file/d/1o8VD9wsI1YarQYV6AwzJaCyGZd4xR9iA/view?usp=sharing)

## 📖 Overview
EventHive is a fully functional, production-ready REST API built with Node.js, Express, TypeScript, and PostgreSQL. It features a feature-based modular architecture (route → controller → service) and enforces strict role-based access control.

### 🛠️ Tech Stack
- **Runtime:** Node.js (LTS)
- **Language:** TypeScript (Strict Mode)
- **Framework:** Express.js (v5.x)
- **Database:** PostgreSQL (NeonDB) with `pg` (Pool) driver
- **Authentication:** JSON Web Tokens (JWT) & bcrypt
- **Deployment:** Vercel (Serverless)

### ✨ Key Features
- **JWT Authentication:** Secure login and registration with hashed passwords.
- **Role-Based Access Control (RBAC):** Distinct permissions for `attendee` and `organizer`.
- **Event Management:** Organizers can create, update, and delete their own events.
- **Smart Booking System:** Attendees can book tickets with automatic price calculation and seat validation.
- **Transaction Safety:** Prevent overbooking using PostgreSQL `FOR UPDATE` row locking within transactions.
- **Centralized Error Handling:** Custom `AppError` class for consistent API responses.
- **Raw SQL:** Parameterized queries (`$1, $2`) to prevent SQL injection.

---

## 👥 User Roles & Permissions

| Role | Allowed Actions |
| :--- | :--- |
| **Attendee** | Register/Login · Browse & Search events · Book tickets · View own booking history · Cancel own bookings |
| **Organizer** | All attendee permissions (except booking own events) · Create, Update, Delete **own** organized events |

---

## 🚀 Setup & Installation (Local Development)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AritraApon/EventHive-Backend.git
   cd EventHive-Backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=5000
   DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
   JWT_SECRET=your_super_secret_key_here
   JWT_EXPIRES_IN=7d
   ```

4. **Run the application:**
   ```bash
   npm run dev
   ```

---

## 📡 API Endpoints Documentation

**Base URL:** `/api/v1`

### 🔐 Authentication Module
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Public | Register a new user (attendee/organizer) |
| `POST` | `/auth/login` | Public | Login and receive a JWT token |

### 🎫 Events Module
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/events` | Organizer | Create a new event |
| `GET` | `/events` | Public | Get all events (Optional `?search=query`) |
| `GET` | `/events/:id` | Public | Get a single event by ID (includes organizer info) |
| `PATCH` | `/events/:id` | Owner Organizer | Update event details |
| `DELETE` | `/events/:id` | Owner Organizer | Delete an event |

### 🎟️ Bookings Module
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/bookings` | Authenticated | Book tickets for an event |
| `GET` | `/bookings` | Authenticated | Get the logged-in user's booking history |
| `PATCH` | `/bookings/:id/cancel`| Authenticated | Cancel a booking |

---

## 📝 Request/Response Examples

### 1. Create Event (Organizer)
**Request:** `POST /api/v1/events`
**Header:** `Authorization: Bearer <JWT_TOKEN>`
```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```
**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "price": "1500.00",
    "available_seats": 50,
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

### 2. Book Tickets (Attendee)
**Request:** `POST /api/v1/bookings`
**Header:** `Authorization: Bearer <JWT_TOKEN>`
```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```
**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

---

## 🚨 Standard Error Response
All errors follow a consistent JSON structure:
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "tickets_booked", "message": "Must be at least 1" }
  ]
}
```



### 3. Login (User)
**Request:** `POST /api/v1/auth/login`
```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

### 4. Get All Events (With Optional Search)
**Request:** `GET /api/v1/events?search=TypeScript` (Public)
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

### 5. Get Single Event by ID
**Request:** `GET /api/v1/events/1` (Public)
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

### 6. Update Event (Owner Organizer)
**Request:** `PATCH /api/v1/events/1`
**Header:** `Authorization: Bearer <JWT_TOKEN>`
```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

### 7. Delete Event (Owner Organizer)
**Request:** `DELETE /api/v1/events/1`
**Header:** `Authorization: Bearer <JWT_TOKEN>`
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

### 8. Get User Bookings (Attendee/Organizer)
**Request:** `GET /api/v1/bookings`
**Header:** `Authorization: Bearer <JWT_TOKEN>`
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

### 9. Cancel Booking (Attendee/Organizer)
**Request:** `PATCH /api/v1/bookings/1/cancel`
**Header:** `Authorization: Bearer <JWT_TOKEN>`
**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```




## 👨‍💻 Author
**Aritra Apon**
- GitHub: [@AritraApon](https://github.com/AritraApon)
-Email: aritromazumdar8@gmail.com


---

