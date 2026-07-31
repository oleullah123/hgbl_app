const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

// POST /api/visits  -> create a new visit (consultation + prescription) for a patient
router.post("/", (req, res) => {
  const {
    patientId,
    complaints,
    diagnosis,
    investigations,
    bp,
    pulse,
    temp,
    weight,
    advice,
    followUp,
    medicines, // array of { name, dose, duration, timing }
  } = req.body;

  if (!patientId) {
    return res.status(400).json({ error: "রোগী নির্বাচন করা হয়নি" });
  }

  const patient = db
    .prepare("SELECT * FROM patients WHERE id = ? AND doctor_id = ?")
    .get(patientId, req.doctor.id);
  if (!patient) return res.status(404).json({ error: "রোগী পাওয়া যায়নি" });

  const cleanMeds = Array.isArray(medicines)
    ? medicines.filter((m) => m && m.name && m.name.trim())
    : [];

  const info = db
    .prepare(
      `INSERT INTO visits
        (patient_id, doctor_id, complaints, diagnosis, investigations, bp, pulse, temp, weight, advice, follow_up, medicines_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      patient.id,
      req.doctor.id,
      complaints || "",
      diagnosis || "",
      investigations || "",
      bp || "",
      pulse || "",
      temp || "",
      weight || "",
      advice || "",
      followUp || "",
      JSON.stringify(cleanMeds)
    );

  const visit = db.prepare("SELECT * FROM visits WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ visit: { ...visit, medicines: JSON.parse(visit.medicines_json) } });
});

// GET /api/visits/:id -> fetch a single visit (for the prescription preview screen)
router.get("/:id", (req, res) => {
  const visit = db
    .prepare("SELECT * FROM visits WHERE id = ? AND doctor_id = ?")
    .get(req.params.id, req.doctor.id);
  if (!visit) return res.status(404).json({ error: "প্রেসক্রিপশন পাওয়া যায়নি" });

  const patient = db.prepare("SELECT * FROM patients WHERE id = ?").get(visit.patient_id);

  res.json({
    visit: { ...visit, medicines: JSON.parse(visit.medicines_json) },
    patient,
  });
});

module.exports = router;
