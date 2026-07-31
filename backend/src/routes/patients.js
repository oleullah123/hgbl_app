const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

// GET /api/patients?search=...
router.get("/", (req, res) => {
  const { search } = req.query;
  const doctorId = req.doctor.id;

  let rows;
  if (search) {
    rows = db
      .prepare(
        `SELECT * FROM patients WHERE doctor_id = ? AND name LIKE ? ORDER BY created_at DESC`
      )
      .all(doctorId, `%${search}%`);
  } else {
    rows = db
      .prepare(`SELECT * FROM patients WHERE doctor_id = ? ORDER BY created_at DESC`)
      .all(doctorId);
  }

  // attach last visit summary
  const withLastVisit = rows.map((p) => {
    const lastVisit = db
      .prepare(
        `SELECT complaints, created_at FROM visits WHERE patient_id = ? ORDER BY created_at DESC LIMIT 1`
      )
      .get(p.id);
    return {
      ...p,
      lastVisitAt: lastVisit ? lastVisit.created_at : null,
      lastComplaint: lastVisit ? lastVisit.complaints : "",
    };
  });

  res.json({ patients: withLastVisit });
});

// POST /api/patients
router.post("/", (req, res) => {
  const { name, age, gender, phone } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: "নাম এবং হোয়াটসঅ্যাপ নাম্বার আবশ্যক" });
  }

  const info = db
    .prepare(
      `INSERT INTO patients (doctor_id, name, age, gender, phone) VALUES (?, ?, ?, ?, ?)`
    )
    .run(req.doctor.id, name, age || "", gender || "", normalizePhone(phone));

  const patient = db.prepare("SELECT * FROM patients WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ patient });
});

// GET /api/patients/:id  (with visit history)
router.get("/:id", (req, res) => {
  const patient = db
    .prepare("SELECT * FROM patients WHERE id = ? AND doctor_id = ?")
    .get(req.params.id, req.doctor.id);

  if (!patient) return res.status(404).json({ error: "রোগী পাওয়া যায়নি" });

  const visits = db
    .prepare("SELECT * FROM visits WHERE patient_id = ? ORDER BY created_at DESC")
    .all(patient.id)
    .map((v) => ({ ...v, medicines: JSON.parse(v.medicines_json) }));

  res.json({ patient, visits });
});

module.exports = router;
