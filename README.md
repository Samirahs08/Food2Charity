# Food2Charity 🌿

> **Bridging Surplus to Need** — Food2Charity connects food donors with receivers through smart automation, real-time tracking, and intelligent matching — turning surplus into hope.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite 8, TailwindCSS 4, Framer Motion, Recharts |
| **Backend** | Node.js, Express 5, MongoDB, Socket.io |
| **Auth** | JWT (JSON Web Tokens), bcryptjs |
| **Real-time** | Socket.io (WebSocket) |

## 📦 Setup Instructions

### Prerequisites
- **Node.js** v18+ installed
- **MongoDB** running locally (or a MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/Food2Charity.git
cd Food2Charity
```

### 2. Setup Backend
```bash
cd server
npm install
```

Create a `.env` file in `/server`:
```env
DB_URI=mongodb://localhost:27017
JWT_SECRET=your_super_secret_key_here
PORT=5000
```

Start the server:
```bash
node index.js
```

### 3. Setup Frontend
```bash
cd client
npm install
```

Create a `.env` file in `/client` (optional):
```env
VITE_API_URL=http://localhost:5000
```

Start the dev server:
```bash
npm run dev
```

The app will be available at **http://localhost:5173**

## 🏗️ Project Structure

```
Food2Charity/
├── client/                     # React Frontend (Vite)
│   └── src/
│       ├── components/         # Shared components
│       │   ├── Navbar.jsx          # Global navbar with role-aware links
│       │   ├── Footer.jsx          # Footer component
│       │   ├── FoodCard.jsx        # Food listing card
│       │   ├── StatusBadge.jsx     # Colored status pill
│       │   ├── FoodCategoryIcon.jsx # Category icons
│       │   ├── NotificationBell.jsx # Real-time Socket.io alerts
│       │   ├── LoadingSpinner.jsx   # Spinner + skeleton cards
│       │   ├── EmptyState.jsx       # No-data illustrations
│       │   ├── ConfirmModal.jsx     # Destructive action confirmation
│       │   └── ErrorBoundary.jsx    # React error boundary
│       ├── layout/             # Dashboard layouts
│       │   ├── MainLayout.jsx      # Public pages layout
│       │   ├── DonorLayout.jsx     # Donor sidebar layout
│       │   ├── ReceiverLayout.jsx  # Receiver sidebar layout
│       │   └── AdminLayout.jsx     # Admin sidebar layout
│       ├── pages/              # All page components
│       │   ├── Home.jsx            # Landing page
│       │   ├── Login.jsx           # Login form
│       │   ├── Register.jsx        # Registration form
│       │   ├── Profile.jsx         # Shared profile page
│       │   ├── NotFound.jsx        # 404 page
│       │   ├── Unauthorized.jsx    # Access denied page
│       │   ├── donor/
│       │   │   ├── DonorDashboard.jsx
│       │   │   ├── AddDonation.jsx
│       │   │   ├── MyDonations.jsx
│       │   │   └── DonorAnalytics.jsx   # Charts & stats
│       │   ├── receiver/
│       │   │   ├── ReceiverDashboard.jsx
│       │   │   ├── BrowseFood.jsx
│       │   │   └── MyRequests.jsx
│       │   └── admin/
│       │       ├── AdminDashboard.jsx
│       │       ├── UserManagement.jsx
│       │       ├── DonationOversight.jsx
│       │       ├── PendingMatches.jsx
│       │       └── AdminAnalytics.jsx   # Platform analytics
│       ├── providers/          # Context providers
│       │   ├── AuthProvider.jsx    # JWT auth context
│       │   └── SocketProvider.jsx  # Socket.io context
│       └── routes/             # Routing
│           ├── Routes.jsx          # All route definitions
│           └── PrivateRoute.jsx    # Auth guard component
│
└── server/                     # Express Backend
    ├── index.js                # App entry, Socket.io setup
    ├── .env                    # Environment variables
    ├── middleware/             # Auth middleware
    └── routes/
        ├── auth.js             # Register, Login, Profile, Password
        ├── donations.js        # CRUD donations
        ├── requests.js         # CRUD requests
        ├── match.js            # Smart matching engine
        ├── admin.js            # Admin operations
        └── analytics.js        # Analytics & demand insights
```

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login with email/password |
| GET | `/api/auth/me` | Get current user (JWT) |
| PATCH | `/api/auth/profile` | Update profile |
| PATCH | `/api/auth/password` | Change password |
| DELETE | `/api/auth/account` | Delete account |

### Donations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/donations` | Create donation |
| GET | `/api/donations/available` | Browse available |
| GET | `/api/donations/my?email=` | Donor's donations |
| PATCH | `/api/donations/:id/cancel` | Cancel donation |
| PATCH | `/api/donations/:id/confirm` | Confirm pickup |

### Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/requests` | Create request |
| GET | `/api/requests/my?email=` | My requests |
| PATCH | `/api/requests/:id/cancel` | Cancel request |
| POST | `/api/requests/:id/rate` | Rate donor |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/donor/:id` | Donor-specific stats |
| GET | `/api/analytics/platform` | Platform-wide data |
| GET | `/api/analytics/demand` | Demand vs supply |

> All analytics endpoints support `?from=date&to=date` query filters.

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Platform overview |
| GET | `/api/admin/users` | All users |
| PATCH | `/api/admin/users/:id/suspend` | Suspend/unsuspend |
| DELETE | `/api/admin/users/:id` | Delete user |
| GET | `/api/admin/donations` | All donations |
| PATCH | `/api/admin/donations/:id/force` | Force complete/cancel |
| GET | `/api/admin/activity` | Live activity feed |

## ✅ Features Checklist

- ✅ JWT auth on all protected routes
- ✅ Role guards on all dashboards (donor/receiver/admin)
- ✅ Socket.io connected on login (real-time notifications)
- ✅ All forms validated (frontend + backend)
- ✅ Error boundaries on all pages
- ✅ Loading states on all async calls (spinners + skeletons)
- ✅ 404 and unauthorized pages
- ✅ Environment variables for all secrets
- ✅ Mobile responsive design with hamburger menus
- ✅ Recharts analytics with ResponsiveContainer
- ✅ Toast notifications for success/error
- ✅ Profile management with password change
- ✅ Account deletion with confirmation modal

## 📱 User Roles

| Role | Dashboard | Features |
|------|-----------|----------|
| **Donor** | `/donor` | Add donations, track status, view analytics, manage profile |
| **Receiver** | `/receiver` | Browse food, make requests, track timeline, rate donors |
| **Admin** | `/admin` | User management, donation oversight, platform analytics, demand insights |

## 📊 Analytics Charts

### Donor Analytics (`/donor/analytics`)
- 📈 Line chart: Donations over time
- 🥧 Pie chart: Category breakdown
- 📊 Bar chart: Monthly totals
- Stat cards: Kg donated, meals enabled, top category

### Admin Analytics (`/admin/analytics`)
- 📈 Area chart: Donations vs requests over time
- 🏙️ Bar chart: Top cities by activity
- 🍩 Donut chart: Fulfillment rate
- 🏆 Table: Top 10 donors
- 🔥 Table: Most requested categories
- 🧠 Demand insights panel with urgency colors

## 📄 License

MIT License — Built with ❤️ for reducing food waste.
