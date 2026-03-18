# Passwordless Authentication with WebAuthn - MERN Stack

A complete passwordless authentication system using WebAuthn (FIDO2) built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- **Passwordless Registration**: Users create accounts and register passkeys using biometric or PIN authentication
- **Secure Authentication**: Sign in using registered passkeys stored on your device
- **Credential Management**: View, add, and delete passkeys from the dashboard
- **WebAuthn Standards**: Fully compliant with W3C WebAuthn standards
- **JWT Tokens**: Secure session management with JWT
- **Rate Limiting**: Protection against brute force attacks
- **CORS Enabled**: Secure cross-origin requests
- **Responsive UI**: Modern React UI with Tailwind CSS

## Project Structure

```
.
├── backend/                 # Express Node.js backend
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Authentication middleware
│   ├── utils/              # WebAuthn utilities
│   ├── server.js           # Express server
│   └── package.json        # Backend dependencies
└── frontend/               # React Vite frontend
    ├── src/
    │   ├── components/     # React components
    │   ├── pages/          # Page components
    │   ├── utils/          # WebAuthn utilities
    │   ├── api/            # API client
    │   ├── store/          # Zustand store
    │   ├── App.jsx         # Main app component
    │   └── main.jsx        # Entry point
    ├── index.html          # HTML template
    ├── vite.config.js      # Vite configuration
    └── package.json        # Frontend dependencies
```

## Prerequisites

- Node.js 16+ and npm/pnpm
- MongoDB (local or Atlas)
- Modern browser with WebAuthn support (Chrome, Firefox, Safari, Edge)

## Backend Setup

### 1. Navigate to backend directory
```bash
cd backend
```

### 2. Install dependencies
```bash
npm install
# or
pnpm install
```

### 3. Create .env file
Copy `.env.example` to `.env` and update with your values:
```bash
cp .env.example .env
```

Example `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/passwordless-auth
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173
RP_ID=localhost
RP_NAME=Passwordless Auth App
ORIGIN=http://localhost:5173
```

### 4. Start the backend server
```bash
npm run dev
# or
npm start
```

The server will run on `http://localhost:5000`

## Frontend Setup

### 1. Navigate to frontend directory
```bash
cd frontend
```

### 2. Install dependencies
```bash
npm install
# or
pnpm install
```

### 3. Create .env file
```bash
cp .env.example .env
```

The default API URL is `http://localhost:5000/api`

### 4. Start the development server
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Authentication Endpoints

#### POST `/api/auth/register/start`
Initialize registration process
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "displayName": "John Doe"
}
```

#### POST `/api/auth/register/complete`
Complete registration with WebAuthn credential
```json
{
  "userId": "user_id",
  "credential": { /* WebAuthn credential */ },
  "deviceName": "My iPhone"
}
```

#### POST `/api/auth/authenticate/start`
Initialize authentication process
```json
{
  "username": "john_doe"
}
```

#### POST `/api/auth/authenticate/complete`
Complete authentication with WebAuthn credential
```json
{
  "username": "john_doe",
  "credential": { /* WebAuthn credential */ }
}
```

#### GET `/api/auth/user`
Get current user (requires authentication)
- Headers: `Authorization: Bearer <token>`

#### GET `/api/auth/credentials`
Get all user credentials (requires authentication)
- Headers: `Authorization: Bearer <token>`

#### DELETE `/api/auth/credentials/:id`
Delete a credential (requires authentication)
- Headers: `Authorization: Bearer <token>`

#### POST `/api/auth/logout`
Logout user (requires authentication)
- Headers: `Authorization: Bearer <token>`

## Security Considerations

### Database
- Use MongoDB Atlas or secure self-hosted MongoDB in production
- Enable authentication and IP whitelisting
- Use TLS/SSL for connections

### Environment Variables
- Keep `JWT_SECRET` secure and use a strong random string
- Never commit `.env` files to version control
- Use different secrets for different environments

### HTTPS
- Always use HTTPS in production
- Update `ORIGIN` and `ALLOWED_ORIGINS` for your production domain

### Rate Limiting
- Default: 100 requests per 15 minutes per IP
- Auth endpoints: 5 requests per 15 minutes per IP

### WebAuthn Configuration
- `RP_ID`: Must match your domain exactly
- `ORIGIN`: Must match your frontend URL exactly

## Testing the Application

### 1. Open the frontend in your browser
```
http://localhost:5173
```

### 2. Click "Create an Account"
- Enter username, email, and optional display name
- Click "Continue"

### 3. Register Passkey
- Enter a device name
- Click "Create Passkey"
- Follow your browser's biometric or PIN authentication flow

### 4. Sign In
- Enter your username
- Click "Sign In with Passkey"
- Complete biometric or PIN authentication

### 5. Manage Credentials
- View all registered passkeys on the dashboard
- Add additional passkeys for different devices
- Delete passkeys you no longer need

## Troubleshooting

### WebAuthn Not Available
- Ensure your browser supports WebAuthn (Chrome 67+, Firefox 60+, Safari 13+, Edge 18+)
- WebAuthn requires HTTPS in production (HTTP is allowed for localhost)

### MongoDB Connection Error
- Verify MongoDB is running and accessible
- Check `MONGODB_URI` environment variable
- Ensure IP whitelisting is configured for MongoDB Atlas

### CORS Errors
- Update `ALLOWED_ORIGINS` to include your frontend URL
- Ensure the origin exactly matches (including protocol and port)

### Token Expiration
- Tokens expire after the duration specified in `JWT_EXPIRE`
- Implement token refresh logic if needed
- Users will be logged out and redirected to login page

## Production Deployment

### Backend (e.g., Vercel, Heroku, AWS)
1. Set environment variables on hosting platform
2. Deploy the backend directory
3. Update `ALLOWED_ORIGINS` for frontend URL
4. Use MongoDB Atlas for database

### Frontend (e.g., Vercel, Netlify)
1. Update `VITE_API_URL` to production backend URL
2. Build: `npm run build`
3. Deploy the `dist` folder

### Security Checklist
- [ ] Use HTTPS for both frontend and backend
- [ ] Set strong, random `JWT_SECRET`
- [ ] Configure CORS properly for your domain
- [ ] Enable rate limiting
- [ ] Use MongoDB Atlas or secure database
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS enforcement
- [ ] Review and update security headers in helmet configuration

## Dependencies

### Backend
- `@simplewebauthn/server`: WebAuthn server library
- `express`: Web framework
- `mongoose`: MongoDB ODM
- `jsonwebtoken`: JWT token management
- `helmet`: Security headers
- `cors`: Cross-origin support
- `express-rate-limit`: Rate limiting

### Frontend
- `react`: UI library
- `react-router-dom`: Routing
- `axios`: HTTP client
- `zustand`: State management
- `@simplewebauthn/browser`: WebAuthn browser API
- `tailwindcss`: CSS framework
- `vite`: Build tool

## License

MIT

## Support

For issues and questions, please refer to:
- [WebAuthn Spec](https://www.w3.org/TR/webauthn-2/)
- [SimpleWebAuthn Docs](https://simplewebauthn.dev/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express Documentation](https://expressjs.com/)
