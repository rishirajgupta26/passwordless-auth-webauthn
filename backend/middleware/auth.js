import jwt from 'jsonwebtoken';

// ✅ Tip: Default secret rakho development ke liye taaki crash na ho
const JWT_SECRET = process.env.JWT_SECRET || 'rishi_m2_secret_key';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  // Debugging: Terminal mein check karne ke liye ki token aa raha hai ya nahi
  // console.log("Header received:", authHeader); 

  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.log("❌ JWT Verification Failed:", err.message);
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    // User object ko request mein attach karo
    req.user = user;
    next();
  });
};

export const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (!err) {
        req.user = user;
      }
      next();
    });
  } else {
    next();
  }
};