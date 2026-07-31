require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./db");

const username = "doctor";
const password = "password123";

const exists = db.prepare("SELECT id FROM doctors WHERE username = ?").get(username);

if (exists) {
  console.log(`Demo doctor already exists (username: ${username})`);
} else {
  const passwordHash = bcrypt.hashSync(password, 10);
  db.prepare(
    `INSERT INTO doctors (name, username, password_hash, degree, reg_no, chamber, chamber_time, is_admin)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    "ডা. সাদিয়া রহমান",
    username,
    passwordHash,
    "এমবিবিএস, এফসিপিএস (মেডিসিন)",
    "BMDC-A-54210",
    "হেলথ গার্ড ডায়াগনস্টিক ও কনসালটেশন সেন্টার, ঢাকা",
    "শনি–বৃহঃ, বিকাল ৫টা – রাত ৯টা"
  );
  console.log(`Demo admin doctor created -> username: ${username} | password: ${password}`);
}
