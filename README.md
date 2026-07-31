# HGBL — Doctor Prescription App

Health Guard Bangladesh Ltd. এর জন্য তৈরি ফুল-স্ট্যাক অ্যাপ্লিকেশন। ডাক্তার লগইন করে রোগীর তথ্য ও সমস্যা লিখে প্রেসক্রিপশন তৈরি করবেন, এবং রোগীর WhatsApp নাম্বারে সরাসরি PDF হিসেবে পাঠাবেন।

## স্ট্যাক
- **Backend:** Node.js + Express + SQLite (better-sqlite3) + JWT auth
- **Frontend:** React (Vite) + Tailwind CSS + react-router
- **Prescription PDF:** html2canvas + jsPDF (ব্রাউজারে জেনারেট হয়)
- **WhatsApp:** Web Share API দিয়ে PDF শেয়ার (ডাক্তার এক ট্যাপে WhatsApp বেছে নেবেন)

## লোকালি চালানো

### ১. Backend
```bash
cd backend
npm install
cp .env.example .env      # JWT_SECRET বদলে দিন প্রোডাকশনে
npm run seed               # প্রথম অ্যাডমিন ডাক্তার তৈরি করবে (username: doctor, password: password123)
npm run dev                 # http://localhost:4000
```

### ২. Frontend
```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

ব্রাউজারে `http://localhost:5173` খুলে `doctor` / `password123` দিয়ে লগইন করুন।

## WhatsApp PDF পাঠানো সম্পর্কে জরুরি তথ্য

এই অ্যাপ **বিনামূল্যে** পদ্ধতি ব্যবহার করে (WhatsApp Business API/Twilio ছাড়া):
- মোবাইলে (বিশেষত Android Chrome, এবং আধুনিক iOS Safari) "WhatsApp-এ PDF পাঠান" বাটনে ক্লিক করলে ফোনের native শেয়ার শিট খুলবে, যেখানে ডাক্তার WhatsApp বেছে নিয়ে সরাসরি PDF ফাইলসহ পাঠাতে পারবেন — মাত্র এক-দুই ট্যাপ।
- ডেস্কটপ ব্রাউজারে ফাইল শেয়ারিং API সমর্থিত না থাকায়, PDF অটো-ডাউনলোড হবে এবং WhatsApp Web/চ্যাট খুলে যাবে; ডাক্তারকে ফাইলটি ম্যানুয়ালি অ্যাটাচ করতে হবে।
- সম্পূর্ণ zero-click অটোমেশন (কোনো ম্যানুয়াল ধাপ ছাড়া) চাইলে WhatsApp Business API/Twilio লাগবে, যেখানে প্রতি মেসেজে খরচ হয় এবং ব্যবসায়িক অ্যাকাউন্ট ভেরিফিকেশন প্রয়োজন।

## ডাক্তার অ্যাকাউন্ট ব্যবস্থাপনা

- **প্রথম অ্যাকাউন্ট (bootstrap):** `npm run seed` চালালে প্রথম ডাক্তার তৈরি হয়, যিনি স্বয়ংক্রিয়ভাবে **অ্যাডমিন**। ডাটাবেসে কোনো ডাক্তার না থাকলেই শুধু `/api/auth/register` কাজ করে — এরপর এই রুট চিরতরে বন্ধ হয়ে যায়, কেউ নিজে থেকে সাইন-আপ করে ডাক্তার হতে পারবে না।
- **নতুন ডাক্তার যোগ করা:** অ্যাডমিন ডাক্তার লগইন করে ড্যাশবোর্ডে "ডাক্তার ব্যবস্থাপনা" (উপরে ডানদিকে) থেকে নাম, ইউজারনেম, পাসওয়ার্ড দিয়ে সরাসরি UI থেকেই নতুন ডাক্তার (চাইলে অ্যাডমিনও) যোগ করতে পারবেন। এই ফিচারটি শুধু অ্যাডমিন অ্যাকাউন্টের জন্য দৃশ্যমান।
- সাধারণ (non-admin) ডাক্তাররা শুধু নিজের রোগী ও প্রেসক্রিপশন দেখতে/লিখতে পারবেন, নতুন ডাক্তার যোগ করতে পারবেন না — ব্যাকএন্ডেও এটি জোরপূর্বক প্রয়োগ করা আছে (`requireAdmin` middleware), শুধু ফ্রন্টএন্ডে লুকানো না।

## প্রোডাকশনে ডিপ্লয় করা

### Backend
SQLite ফাইল-বেইজড হওয়ায় যেকোনো Node.js হোস্টিং-এ চালানো যায় (persistent disk দরকার):
- **Railway** বা **Render**: GitHub রিপো কানেক্ট করুন, `backend` ফোল্ডারকে রুট ধরে বিল্ড করুন, environment variables (`JWT_SECRET`, `CORS_ORIGIN`) সেট করুন। বড় স্কেলে গেলে SQLite এর বদলে PostgreSQL/Managed DB ব্যবহার বিবেচনা করুন — কোড স্ট্রাকচার (routes/models) একই থাকবে, শুধু `src/db.js` পরিবর্তন করতে হবে।

### Frontend
- **Vercel** বা **Netlify**: `frontend` ফোল্ডার কানেক্ট করুন, build command `npm run build`, output directory `dist`।
- Environment variable `VITE_API_URL` সেট করুন আপনার ডিপ্লয়কৃত backend URL দিয়ে (যেমন `https://your-backend.up.railway.app/api`)।

## নিরাপত্তা চেকলিস্ট (প্রোডাকশনে যাওয়ার আগে)
- [ ] `JWT_SECRET` একটি লম্বা, র‍্যান্ডম স্ট্রিং দিয়ে বদলান
- [x] `/api/auth/register` স্বয়ংক্রিয়ভাবে বন্ধ হয়ে যায় প্রথম ডাক্তার তৈরি হওয়ার পর — নতুন ডাক্তার শুধু অ্যাডমিন UI থেকে যোগ করা যায়
- [ ] HTTPS বাধ্যতামূলক করুন
- [ ] নিয়মিত ডাটাবেস ব্যাকআপ নিন (SQLite ফাইল কপি করলেই হবে)
- [ ] ডেমো পাসওয়ার্ড (`password123`) প্রোডাকশনে যাওয়ার আগেই পরিবর্তন করুন

## ফোল্ডার স্ট্রাকচার
```
backend/
  src/
    db.js               # SQLite schema
    middleware/auth.js   # JWT verify middleware
    routes/auth.js        # register/login/me
    routes/patients.js    # patient CRUD (doctor-scoped)
    routes/visits.js      # prescription create/fetch
    seed.js                # demo doctor seeder
frontend/
  src/
    pages/                # Login, Dashboard, NewPatient, Visit, Prescription
    components/            # Logo, TopBar, Field, watermark/divider
    context/AuthContext.jsx
    api/client.js           # fetch wrapper + JWT storage
```
