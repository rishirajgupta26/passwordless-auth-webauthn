# Quick Start - Passwordless Authentication with WebAuthn

Get your passwordless authentication app running in 5 minutes!

## Option 1: Docker Compose (Fastest - 1 command)

```bash
docker-compose up
```

That's it! Access the app:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

---

## Option 2: Manual Setup (5-10 minutes)

### 1. Start MongoDB (choose one)

**Local MongoDB:**
```bash
mongod
```

**Or use MongoDB Atlas (Cloud):**
- Create account at https://www.mongodb.com/cloud/atlas
- Create a cluster
- Copy connection string

### 2. Setup Backend

```bash
cd backend

# Create .env file
cp .env.example .env

# For local MongoDB, .env should have:
# MONGODB_URI=mongodb://localhost:27017/passwordless-auth

# Install and start
npm install
npm run dev
```

Backend running at: http://localhost:5000

### 3. Setup Frontend (New Terminal)

```bash
cd frontend

# Create .env file
cp .env.example .env

# Install and start
npm install
npm run dev
```

Frontend running at: http://localhost:5173

---

## First Test

1. Open http://localhost:5173 in your browser
2. Click "Create an Account"
3. Fill in username, email, display name
4. Click "Continue"
5. Enter device name (e.g., "My Laptop")
6. Click "Create Passkey"
7. Complete biometric/PIN authentication
8. Welcome to your dashboard!

---

## Next Steps

### Explore the App
- View registered passkeys on dashboard
- Add another passkey from a different device
- Delete passkeys
- Sign out and sign back in

### Read Documentation
- **README.md** - Full feature documentation
- **SETUP.md** - Detailed setup instructions
- **TESTING.md** - Comprehensive testing guide

### Customize for Production
1. Update environment variables in `.env` files
2. Configure MongoDB Atlas
3. Set up HTTPS
4. Deploy to production

---

## Troubleshooting

### Port Already in Use
```bash
# Find what's using port 5000
lsof -i :5000

# Kill the process (macOS/Linux)
kill -9 <PID>
```

### MongoDB Connection Failed
- Ensure MongoDB is running
- Check `MONGODB_URI` in `backend/.env`
- Verify MongoDB credentials for Atlas

### WebAuthn Not Working
- Use Chrome, Firefox, Safari, or Edge
- WebAuthn requires HTTPS in production
- Ensure device supports biometric/PIN

### Can't Connect Frontend to Backend
- Check backend is running on port 5000
- Verify `VITE_API_URL` in `frontend/.env`
- Check browser console for CORS errors

---

## Key Files

**Backend:**
- `backend/server.js` - Express server
- `backend/routes/auth.js` - Authentication endpoints
- `backend/models/User.js` & `Credential.js` - Database schemas

**Frontend:**
- `frontend/src/App.jsx` - Main app component
- `frontend/src/pages/LoginPage.jsx` - Login UI
- `frontend/src/pages/RegisterPage.jsx` - Registration UI
- `frontend/src/pages/DashboardPage.jsx` - Dashboard UI

---

## API Quick Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/auth/register/start` | POST | Start registration |
| `/auth/register/complete` | POST | Complete registration |
| `/auth/authenticate/start` | POST | Start login |
| `/auth/authenticate/complete` | POST | Complete login |
| `/auth/user` | GET | Get current user |
| `/auth/credentials` | GET | Get all passkeys |
| `/auth/credentials/:id` | DELETE | Delete a passkey |
| `/auth/logout` | POST | Logout user |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│          Browser (React + Vite)                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  LoginPage / RegisterPage / Dashboard       │   │
│  │  Uses @simplewebauthn/browser               │   │
│  └─────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────┘
                     │
                     │ HTTP/HTTPS
                     │
┌────────────────────▼────────────────────────────────┐
│   Express Backend (Node.js)                         │
│  ┌─────────────────────────────────────────────┐   │
│  │  WebAuthn Routes (/auth/*)                  │   │
│  │  Uses @simplewebauthn/server                │   │
│  │  JWT Token Management                       │   │
│  │  Rate Limiting & Security Headers           │   │
│  └─────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────┘
                     │
                     │ MongoDB Driver
                     │
┌────────────────────▼────────────────────────────────┐
│   MongoDB Database                                  │
│  ┌─────────────────────────────────────────────┐   │
│  │  Users Collection                           │   │
│  │  Credentials Collection (Passkeys)          │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## Tech Stack

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- SimpleWebAuthn
- JWT Authentication
- Helmet (Security Headers)
- Rate Limiting

**Frontend:**
- React 18
- Vite (Build Tool)
- Zustand (State Management)
- SimpleWebAuthn
- Tailwind CSS
- React Router

---

## Features Implemented

✓ User Registration with WebAuthn
✓ Passwordless Login with Passkeys
✓ Multiple Passkey Support
✓ Passkey Management Dashboard
✓ JWT Token Authentication
✓ Input Validation & Sanitization
✓ Rate Limiting
✓ Security Headers
✓ CORS Protection
✓ Error Handling
✓ Responsive UI

---

## What's Next?

### Short Term
- Add email verification
- Implement password recovery
- Add profile editing
- Create admin dashboard

### Medium Term
- OAuth/Social login integration
- Two-factor authentication
- Passkey backup/recovery
- Device fingerprinting

### Long Term
- Biometric analytics
- Security compliance (SOC 2, GDPR)
- Multi-tenant support
- Enterprise features

---

## Support & Resources

- **Issues?** Check TROUBLESHOOTING.md
- **Testing?** See TESTING.md for comprehensive test cases
- **Setup?** Detailed instructions in SETUP.md
- **WebAuthn Docs:** https://simplewebauthn.dev/
- **MongoDB Docs:** https://docs.mongodb.com/

---

## Production Deployment

Ready to go live? Follow these steps:

1. **Database:** Set up MongoDB Atlas
2. **Backend:** Deploy to Vercel, Heroku, or AWS
3. **Frontend:** Deploy to Vercel, Netlify, or AWS
4. **SSL:** Enable HTTPS
5. **Environment:** Update all URLs and secrets

See SETUP.md for detailed production deployment guide.

---

Happy authenticating! 🔐
