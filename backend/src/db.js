const path = require("path");
const Database = require("better-sqlite3");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "..", "data.sqlite");
const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ---------- Schema ----------
db.exec(`
CREATE TABLE IF NOT EXISTS doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  degree TEXT DEFAULT '',
  reg_no TEXT DEFAULT '',
  chamber TEXT DEFAULT '',
  chamber_time TEXT DEFAULT '',
  is_admin INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  age TEXT DEFAULT '',
  gender TEXT DEFAULT '',
  phone TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  complaints TEXT DEFAULT '',
  diagnosis TEXT DEFAULT '',
  investigations TEXT DEFAULT '',
  bp TEXT DEFAULT '',
  pulse TEXT DEFAULT '',
  temp TEXT DEFAULT '',
  weight TEXT DEFAULT '',
  advice TEXT DEFAULT '',
  follow_up TEXT DEFAULT '',
  medicines_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_patients_doctor ON patients(doctor_id);
CREATE INDEX IF NOT EXISTS idx_visits_patient ON visits(patient_id);
CREATE INDEX IF NOT EXISTS idx_visits_doctor ON visits(doctor_id);
`);

// Safe migration: add is_admin to existing databases created before this column existed.
const doctorColumns = db.prepare("PRAGMA table_info(doctors)").all().map((c) => c.name);
if (!doctorColumns.includes("is_admin")) {
  db.exec("ALTER TABLE doctors ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0");
}

module.exports = db;
