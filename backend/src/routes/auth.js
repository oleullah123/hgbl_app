const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

function signToken(doctor) {
  return jwt.sign(
    { id: doctor.id, username: doctor.username, name: doctor.name, isAdmin: !!doctor.is_admin },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function publicDoctor(d) {
  return {
    id: d.id,
    name: d.name,
    username: d.username,
    degree: d.degree,
    regNo: d.reg_no,
    chamber: d.chamber,
    chamberTime: d.chamber_time,
    isAdmin: !!d.is_admin,
    createdAt: d.created_at,
  };
}

function doctorCount() {
  return db.prepare("SELECT COUNT(*) AS c FROM doctors").get().c;
}

function validateNewDoctor({ name, username, password }) {
  if (!name || !username || !password) {
    return "নাম, ইউজারনেম এবং পাসওয়ার্ড আবশ্যক";
  }
  if (password.length < 6) {
    return "পাসওয়ার্ড কমপক্ষে ৬ ক্যারেক্টারের হতে হবে";
  }
  const exists = db.prepare("SELECT id FROM doctors WHERE username = ?").get(username);
  if (exists) {
    return "এই ইউজারনেম ইতিমধ্যে ব্যবহৃত হয়েছে";
  }
  return null;
}

// ---------------------------------------------------------------------------
// Bootstrap-only self-registration.
// This route ONLY works while the doctors table is completely empty (i.e. the
// very first time the app is set up). The account created this way automatically
// becomes an admin. Once any doctor exists, this route is permanently locked —
// nobody can self-register as a doctor from here on. New doctor accounts must
// then be created by an existing admin via POST /api/auth/doctors.
// ---------------------------------------------------------------------------
router.post("/register", (req, res) => {
  if (doctorCount() > 0) {
    return res.status(403).json({
      error: "সাইন-আপ বন্ধ আছে। নতুন ডাক্তার অ্যাকাউন্ট যোগ করতে একজন অ্যাডমিন ডাক্তারকে লগইন করে 'ডাক্তার ব্যবস্থাপনা' থেকে যোগ করতে হবে।",
    });
  }

  const { name, username, password, degree, regNo, chamber, chamberTime } = req.body;
  const validationError = validateNewDoctor({ name, username, password });
  if (validationError) return res.status(400).json({ error: validationError });

  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare(
      `INSERT INTO doctors (name, username, password_hash, degree, reg_no, chamber, chamber_time, is_admin)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(name, username, passwordHash, degree || "", regNo || "", chamber || "", chamberTime || "");

  const doctor = db.prepare("SELECT * FROM doctors WHERE id = ?").get(info.lastInsertRowid);
  const token = signToken(doctor);
  res.status(201).json({ token, doctor: publicDoctor(doctor) });
});

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "ইউজারনেম এবং পাসওয়ার্ড দিন" });
  }

  const doctor = db.prepare("SELECT * FROM doctors WHERE username = ?").get(username);
  if (!doctor || !bcrypt.compareSync(password, doctor.password_hash)) {
    return res.status(401).json({ error: "ইউজারনেম বা পাসওয়ার্ড সঠিক নয়" });
  }

  const token = signToken(doctor);
  res.json({ token, doctor: publicDoctor(doctor) });
});

router.get("/me", requireAuth, (req, res) => {
  const doctor = db.prepare("SELECT * FROM doctors WHERE id = ?").get(req.doctor.id);
  if (!doctor) return res.status(404).json({ error: "একাউন্ট পাওয়া যায়নি" });
  res.json({ doctor: publicDoctor(doctor) });
});

// ---------------------------------------------------------------------------
// Admin-only doctor management.
// Only a logged-in doctor with isAdmin = true can list or create doctor accounts.
// ---------------------------------------------------------------------------
router.get("/doctors", requireAuth, requireAdmin, (req, res) => {
  const doctors = db.prepare("SELECT * FROM doctors ORDER BY created_at DESC").all();
  res.json({ doctors: doctors.map(publicDoctor) });
});

router.post("/doctors", requireAuth, requireAdmin, (req, res) => {
  const { name, username, password, degree, regNo, chamber, chamberTime, isAdmin } = req.body;
  const validationError = validateNewDoctor({ name, username, password });
  if (validationError) return res.status(400).json({ error: validationError });

  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare(
      `INSERT INTO doctors (name, username, password_hash, degree, reg_no, chamber, chamber_time, is_admin)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name,
      username,
      passwordHash,
      degree || "",
      regNo || "",
      chamber || "",
      chamberTime || "",
      isAdmin ? 1 : 0
    );

  const doctor = db.prepare("SELECT * FROM doctors WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ doctor: publicDoctor(doctor) });
});

module.exports = router;
