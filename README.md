# Stagio

Modern internship management platform connecting students, companies, and universities.

## Project Structure

```
stagio/
├── frontend/          # Vue 3 frontend application
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.vue
│   │   │   ├── HeroSection.vue
│   │   │   ├── RolesSection.vue
│   │   │   ├── FeaturesSection.vue
│   │   │   ├── FooterSection.vue
│   │   │   ├── LandingPage.vue
│   │   │   ├── LoginView.vue
│   │   │   └── SignUpView.vue
│   │   ├── App.vue
│   │   └── main.js
│   └── package.json
│
└── backend/           # Node.js + Express backend API
    ├── src/
    │   ├── controllers/
    │   │   └── authController.js
    │   ├── routes/
    │   │   └── authRoutes.js
    │   ├── middleware/
    │   │   └── authMiddleware.js
    │   ├── utils/
    │   │   └── prisma.js
    │   └── server.js
    ├── prisma/
    │   └── schema.prisma
    └── package.json
```

## Getting Started

### Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Backend runs on: http://localhost:3000

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

## API Endpoints

### Auth Routes

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

## Tech Stack

### Frontend

- Vue 3 (Composition API)
- DM Sans Font
- Scoped CSS

### Backend

- Node.js + Express
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Bcrypt

## Environment Variables

Create `.env` file in backend folder:

```env
DATABASE_URL="postgresql://mac@localhost:5432/stagio"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"
```
