const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "লগইন প্রয়োজন" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.doctor = {
      id: payload.id,
      username: payload.username,
      name: payload.name,
      isAdmin: !!payload.isAdmin,
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: "সেশনের মেয়াদ শেষ হয়ে গেছে, আবার লগইন করুন" });
  }
}

// Must be used after requireAuth. Restricts a route to admin doctor accounts only
// (e.g. creating new doctor accounts).
function requireAdmin(req, res, next) {
  if (!req.doctor || !req.doctor.isAdmin) {
    return res.status(403).json({ error: "এই কাজটি শুধু অ্যাডমিন করতে পারবেন" });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
