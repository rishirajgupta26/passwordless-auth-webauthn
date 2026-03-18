# Setup Guide - Passwordless Authentication with WebAuthn

## Quick Start (Local Development)

### Option 1: Manual Setup

#### Prerequisites
- Node.js 16+ installed
- MongoDB running locally (or use MongoDB Atlas)
- Git

#### Step 1: Clone/Download the Project
```bash
cd passwordless-auth-mern
```

#### Step 2: Set up MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB Community Edition: https://docs.mongodb.com/manual/installation/
# Start MongoDB service
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get your connection string: `mongodb+srv://username:password@cluster.mongodb.net/passwordless-auth`

#### Step 3: Setup Backend

```bash
cd backend

# Copy environment file
cp .env.example .env

# Update .env with your MongoDB URI and other settings
# For local MongoDB:
# MONGODB_URI=mongodb://localhost:27017/passwordless-auth

# Install dependencies
npm install

# Start the backend server
npm run dev
```

The backend will start on `http://localhost:5000`

#### Step 4: Setup Frontend

```bash
cd ../frontend

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start the frontend dev server
npm run dev
```

The frontend will start on `http://localhost:5173`

#### Step 5: Test the Application
1. Open your browser to `http://localhost:5173`
2. Click "Create an Account"
3. Follow the registration flow to create a passkey
4. Sign in with your passkey on the login page

---

### Option 2: Docker Compose (Recommended for Complete Setup)

#### Prerequisites
- Docker and Docker Compose installed

#### Step 1: Navigate to project directory
```bash
cd passwordless-auth-mern
```

#### Step 2: Start all services
```bash
docker-compose up
```

This will:
- Start MongoDB on port 27017
- Start the backend on port 5000
- Start the frontend on port 5173

#### Step 3: Access the application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

#### Step 4: Stop services
```bash
docker-compose down
```

---

## Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/passwordless-auth

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# WebAuthn Configuration
RP_ID=localhost          # Relying Party ID (your domain)
RP_NAME=Passwordless Auth App
ORIGIN=http://localhost:5173
```

**Important for Production:**
- Change `JWT_SECRET` to a strong random string
- Update `RP_ID` to your actual domain
- Update `ORIGIN` to your production URL
- Set `NODE_ENV=production`

### Frontend Environment Variables

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

For production:
```env
VITE_API_URL=https://your-api-domain.com/api
```

---

## Development Workflow

### Starting Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### File Structure

```
passwordless-auth-mern/
├── backend/
│   ├── models/
│   │   ├── User.js           # User schema
│   │   └── Credential.js     # WebAuthn credential schema
│   ├── routes/
│   │   └── auth.js           # Authentication endpoints
│   ├── middleware/
│   │   └── auth.js           # JWT verification middleware
│   ├── utils/
│   │   └── webauthn.js       # WebAuthn helpers
│   ├── server.js             # Express app setup
│   ├── package.json
│   └── .env                  # Environment variables (create)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Alert.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── DashboardPage.jsx
│   │   ├── api/
│   │   │   └── auth.js       # API client
│   │   ├── store/
│   │   │   └── authStore.js  # Zustand store
│   │   ├── utils/
│   │   │   └── webauthn.js   # WebAuthn helpers
│   │   ├── App.jsx           # Main app
│   │   └── main.jsx          # Entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env                  # Environment variables (create)
│
├── docker-compose.yml
├── README.md
└── SETUP.md
```

---

## Common Tasks

### Create a New User
1. Go to `http://localhost:5173/register`
2. Fill in username, email, and optional display name
3. Click "Continue"
4. Enter a device name and click "Create Passkey"
5. Complete biometric/PIN authentication

### Sign In
1. Go to `http://localhost:5173/login`
2. Enter your username
3. Click "Sign In with Passkey"
4. Complete biometric/PIN authentication

### Manage Credentials
1. Sign in to access the dashboard
2. View all your registered passkeys
3. Add new passkeys or delete existing ones

### Reset Application
```bash
# Delete MongoDB data (Docker)
docker-compose down -v

# Restart everything
docker-compose up
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find process using port
lsof -i :5000  # Backend
lsof -i :5173  # Frontend
lsof -i :27017 # MongoDB

# Kill process (macOS/Linux)
kill -9 <PID>
```

### MongoDB Connection Issues

**Error: `MongooseError: Cannot connect to MongoDB`**
- Ensure MongoDB is running
- Check `MONGODB_URI` is correct
- Verify network connection to MongoDB Atlas

**Error: `MongoError: authentication failed`**
- Check username and password in `MONGODB_URI`
- Verify IP whitelist in MongoDB Atlas

### WebAuthn Not Working

**Error: `WebAuthn is not available on this device`**
- Browser doesn't support WebAuthn
- Check browser compatibility (Chrome 67+, Firefox 60+, Safari 13+)
- WebAuthn requires HTTPS in production

**Error: `Credential not found`**
- Browser didn't store the passkey
- Try registering again
- Check browser's credential storage settings

### Frontend Can't Connect to Backend

**Error: `CORS error` or `Failed to fetch`**
- Ensure backend is running on port 5000
- Check `ALLOWED_ORIGINS` in backend `.env`
- Verify `VITE_API_URL` in frontend `.env`

### Token Expired

**Error: `Invalid or expired token`**
- Tokens are set to expire after 7 days by default
- Sign in again to get a new token
- Tokens are stored in localStorage

---

## Next Steps

### For Development
1. Install recommended VS Code extensions (ESLint, Prettier)
2. Set up Git pre-commit hooks
3. Create unit tests for API endpoints
4. Add E2E tests with Playwright/Cypress

### For Production
1. Set up HTTPS certificates
2. Configure MongoDB Atlas security
3. Set up CI/CD pipeline
4. Add monitoring and logging
5. Configure automatic backups
6. Set up error tracking (e.g., Sentry)

---

## API Testing with cURL

### Register Start
```bash
curl -X POST http://localhost:5000/api/auth/register/start \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "displayName": "Test User"
  }'
```

### Authenticate Start
```bash
curl -X POST http://localhost:5000/api/auth/authenticate/start \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser"}'
```

### Get Current User
```bash
curl http://localhost:5000/api/auth/user \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Security Reminders

- Never commit `.env` files to Git
- Use strong, random `JWT_SECRET`
- Always use HTTPS in production
- Keep dependencies updated
- Monitor security advisories
- Use MONGODB_URI with strong password
- Enable IP whitelisting for MongoDB Atlas
- Regularly audit registered credentials

---

## Support

For issues:
1. Check the README.md
2. Review error messages in console
3. Check MongoDB connection
4. Verify environment variables
5. Check browser console for errors
6. Check backend logs for errors

## Additional Resources

- [WebAuthn Specification](https://www.w3.org/TR/webauthn-2/)
- [SimpleWebAuthn Documentation](https://simplewebauthn.dev/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev/)
