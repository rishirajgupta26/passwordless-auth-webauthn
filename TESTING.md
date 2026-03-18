# Testing Guide - Passwordless Authentication with WebAuthn

## Manual Testing

### Prerequisites
- Both backend and frontend servers running
- MongoDB connected
- Modern browser with WebAuthn support
- Device with biometric or PIN capabilities

### Test Case 1: User Registration Flow

**Steps:**
1. Open `http://localhost:5173` in your browser
2. Click "Create an Account" or navigate to `/register`
3. Enter the following information:
   - Username: `testuser123`
   - Email: `test@example.com`
   - Display Name: `Test User` (optional)
4. Click "Continue"
5. Enter a device name (e.g., "My Laptop")
6. Click "Create Passkey"
7. Follow your browser's passkey creation dialog
8. Complete biometric/PIN authentication

**Expected Results:**
- Registration page shows "Account created successfully!"
- User is redirected to dashboard after 2 seconds
- Passkey appears in the dashboard's credentials list

**Troubleshooting:**
- If WebAuthn is not available, check browser compatibility
- If passkey creation fails, ensure your device supports biometric/PIN auth

---

### Test Case 2: User Login Flow

**Prerequisites:**
- User account created from Test Case 1

**Steps:**
1. Navigate to `http://localhost:5173/login`
2. Enter username: `testuser123`
3. Click "Sign In with Passkey"
4. Complete biometric/PIN authentication
5. Allow browser to access your passkey

**Expected Results:**
- Authentication succeeds
- User is redirected to dashboard
- Dashboard displays user information and credentials
- JWT token is stored in localStorage

**Troubleshooting:**
- If authentication fails, verify the username is correct
- Check browser console for error messages
- Ensure biometric device is available

---

### Test Case 3: View Credentials on Dashboard

**Prerequisites:**
- User is logged in

**Steps:**
1. After login, verify dashboard displays:
   - User information section with username, email, and display name
   - Credentials section showing registered passkeys
   - Each passkey shows device name and creation date

**Expected Results:**
- All user information is displayed correctly
- Device name shows "My Laptop" (or whatever was set during registration)
- Creation date is formatted correctly
- Transport methods are displayed if available

---

### Test Case 4: Add Another Passkey

**Prerequisites:**
- User is logged in with at least one passkey

**Steps:**
1. On the dashboard, click "Add Another Passkey"
2. Enter a different device name (e.g., "My Phone")
3. Click "Create Passkey"
4. Complete biometric/PIN authentication

**Expected Results:**
- New passkey is added to the credentials list
- Dashboard shows two passkeys
- Both devices are listed separately

---

### Test Case 5: Delete a Passkey

**Prerequisites:**
- User has at least two passkeys registered

**Steps:**
1. On the dashboard, find a passkey to delete
2. Click the "Delete" button next to it
3. Confirm deletion in the popup

**Expected Results:**
- Passkey is removed from the list
- Success message appears: "Passkey deleted successfully"
- Only one passkey remains

**Edge Case:** If user deletes the last passkey:
- System redirects to registration page
- User must register a new passkey

---

### Test Case 6: Logout Flow

**Prerequisites:**
- User is logged in

**Steps:**
1. Click "Sign Out" button in the header
2. Browser should redirect to login page

**Expected Results:**
- JWT token is removed from localStorage
- User is redirected to login page
- User can no longer access the dashboard (accessing /dashboard redirects to /login)

---

## API Testing with cURL

### Test 1: Register Start

```bash
curl -X POST http://localhost:5000/api/auth/register/start \
  -H "Content-Type: application/json" \
  -d '{
    "username": "curltest",
    "email": "curl@test.com",
    "displayName": "Curl Test User"
  }'
```

**Expected Response:**
```json
{
  "userId": "123abc...",
  "options": {
    "challenge": "...",
    "rp": { "id": "localhost", "name": "Passwordless Auth App" },
    "user": { "id": "...", "name": "curltest", "displayName": "Curl Test User" },
    "pubKeyCredParams": [...],
    "timeout": 60000,
    "attestation": "direct",
    "authenticatorSelection": {...}
  }
}
```

---

### Test 2: Authenticate Start

```bash
curl -X POST http://localhost:5000/api/auth/authenticate/start \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser123"}'
```

**Expected Response:**
```json
{
  "options": {
    "challenge": "...",
    "timeout": 60000,
    "rpId": "localhost",
    "allowCredentials": [
      {
        "id": "...",
        "type": "public-key",
        "transports": [...]
      }
    ],
    "userVerification": "preferred"
  }
}
```

---

### Test 3: Get Current User (Requires Token)

```bash
curl -X GET http://localhost:5000/api/auth/user \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "user": {
    "id": "123abc...",
    "username": "testuser123",
    "email": "test@example.com",
    "displayName": "Test User",
    "credentials": [
      {
        "id": "...",
        "deviceName": "My Laptop",
        "createdAt": "2024-01-15T10:30:00Z",
        "transports": [...]
      }
    ]
  }
}
```

---

### Test 4: Get Credentials

```bash
curl -X GET http://localhost:5000/api/auth/credentials \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "credentials": [
    {
      "id": "...",
      "deviceName": "My Laptop",
      "createdAt": "2024-01-15T10:30:00Z",
      "transports": [...]
    }
  ]
}
```

---

### Test 5: Delete Credential

```bash
curl -X DELETE http://localhost:5000/api/auth/credentials/CREDENTIAL_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Credential deleted"
}
```

---

### Test 6: Logout

```bash
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Error Handling Tests

### Test 1: Invalid Credentials

**Endpoint:** `/register/start`

```bash
curl -X POST http://localhost:5000/api/auth/register/start \
  -H "Content-Type: application/json" \
  -d '{"username": "ab", "email": "invalid-email"}'
```

**Expected Response:** 400 Bad Request
```json
{
  "error": "Username must be between 3 and 50 characters"
}
```

---

### Test 2: Duplicate Username

**Endpoint:** `/register/start`

```bash
curl -X POST http://localhost:5000/api/auth/register/start \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser123",
    "email": "different@email.com"
  }'
```

**Expected Response:** 400 Bad Request
```json
{
  "error": "Username or email already exists"
}
```

---

### Test 3: Missing Authorization Token

**Endpoint:** `/user`

```bash
curl -X GET http://localhost:5000/api/auth/user
```

**Expected Response:** 401 Unauthorized
```json
{
  "error": "No token provided"
}
```

---

### Test 4: Invalid Authorization Token

**Endpoint:** `/user`

```bash
curl -X GET http://localhost:5000/api/auth/user \
  -H "Authorization: Bearer invalid.token.here"
```

**Expected Response:** 403 Forbidden
```json
{
  "error": "Invalid or expired token"
}
```

---

### Test 5: Non-existent User

**Endpoint:** `/authenticate/start`

```bash
curl -X POST http://localhost:5000/api/auth/authenticate/start \
  -H "Content-Type: application/json" \
  -d '{"username": "nonexistentuser"}'
```

**Expected Response:** 404 Not Found
```json
{
  "error": "User not found or no credentials"
}
```

---

## Rate Limiting Tests

### Test 1: General Rate Limit (100 requests per 15 minutes)

```bash
# Run 101 requests in quick succession
for i in {1..101}; do
  curl http://localhost:5000/api/health
done
```

**Expected:** 101st request returns 429 Too Many Requests

---

### Test 2: Auth Rate Limit (5 requests per 15 minutes)

```bash
# Run 6 failed login attempts
for i in {1..6}; do
  curl -X POST http://localhost:5000/api/auth/authenticate/start \
    -H "Content-Type: application/json" \
    -d '{"username": "testuser123"}'
done
```

**Expected:** 6th request returns 429 Too Many Requests after 5 successful requests

---

## Security Tests

### Test 1: SQL Injection Attempt (MongoDB)

**Endpoint:** `/register/start`

```bash
curl -X POST http://localhost:5000/api/auth/register/start \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test\"; db.users.deleteMany({}); //",
    "email": "test@test.com"
  }'
```

**Expected:** Input validation prevents injection

---

### Test 2: XSS Attempt in Input

**Endpoint:** `/register/start`

```bash
curl -X POST http://localhost:5000/api/auth/register/start \
  -H "Content-Type: application/json" \
  -d '{
    "username": "<script>alert(\"xss\")</script>",
    "email": "test@test.com"
  }'
```

**Expected:** Malicious characters are sanitized or rejected

---

### Test 3: CORS Validation

```bash
curl -X POST http://localhost:5000/api/auth/register/start \
  -H "Content-Type: application/json" \
  -H "Origin: http://malicious.com" \
  -d '{"username": "test", "email": "test@test.com"}'
```

**Expected:** Request fails due to CORS restrictions if origin not in whitelist

---

## Browser DevTools Testing

### Test 1: Check Network Requests

1. Open browser DevTools (F12)
2. Go to Network tab
3. Register a new user
4. Check network requests:
   - `/auth/register/start` - POST request with user data
   - `/auth/register/complete` - POST request with credential data
   - Response should include JWT token

---

### Test 2: Check Storage

1. Open browser DevTools (F12)
2. Go to Application > Storage > Local Storage
3. After login, verify `token` is stored
4. After logout, verify `token` is removed

---

### Test 3: Check Security Headers

1. In DevTools, go to Network tab
2. Click on any request from the API
3. Check Response Headers:
   - `X-Content-Type-Options: nosniff` ✓
   - `X-Frame-Options: DENY` ✓
   - `X-XSS-Protection: 1; mode=block` ✓
   - `Referrer-Policy: strict-origin-when-cross-origin` ✓

---

## Performance Testing

### Measure Response Times

```bash
# Measure registration start time
time curl -X POST http://localhost:5000/api/auth/register/start \
  -H "Content-Type: application/json" \
  -d '{
    "username": "perftest",
    "email": "perf@test.com"
  }'

# Measure authentication start time
time curl -X POST http://localhost:5000/api/auth/authenticate/start \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser123"}'
```

**Expected:** Responses complete within 1-2 seconds

---

## Troubleshooting Failed Tests

### Backend Issues
- Check MongoDB connection: `mongo --version` and verify MongoDB is running
- Check backend logs: `npm run dev` shows real-time logs
- Verify environment variables: `cat .env` in backend directory

### Frontend Issues
- Check browser console (F12) for errors
- Verify API URL: `VITE_API_URL=http://localhost:5000/api`
- Clear localStorage and try again: `localStorage.clear()`

### WebAuthn Issues
- Ensure browser supports WebAuthn
- Verify `RP_ID` matches your domain
- Check `ORIGIN` environment variable matches frontend URL

---

## Test Summary Checklist

- [ ] User can register with passkey
- [ ] User can login with passkey
- [ ] User can view credentials on dashboard
- [ ] User can add multiple passkeys
- [ ] User can delete passkeys
- [ ] User can logout
- [ ] Invalid inputs are rejected
- [ ] Duplicate usernames are rejected
- [ ] Rate limiting works
- [ ] Security headers are present
- [ ] CORS is enforced
- [ ] JWT tokens work correctly
- [ ] API returns proper error messages
- [ ] Performance is acceptable (< 2s response time)

---

## Next Steps for Advanced Testing

1. **Unit Tests**: Write tests for individual components and functions
2. **Integration Tests**: Test API endpoints with real database
3. **E2E Tests**: Use Playwright or Cypress for end-to-end testing
4. **Load Testing**: Use Apache JMeter or k6 for performance testing
5. **Security Audits**: Use OWASP ZAP or Burp Suite for security testing

---
