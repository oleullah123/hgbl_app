import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, ShieldCheck, User } from "lucide-react";
import TopBar from "../components/TopBar";
import Field, { inputCls } from "../components/Field";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function DoctorsPage() {
  const navigate = useNavigate();
  const { doctor: me } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [degree, setDegree] = useState("");
  const [regNo, setRegNo] = useState("");
  const [chamber, setChamber] = useState("");
  const [chamberTime, setChamberTime] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await api.listDoctors();
      setDoctors(data.doctors);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setName("");
    setUsername("");
    setPassword("");
    setDegree("");
    setRegNo("");
    setChamber("");
    setChamberTime("");
    setIsAdmin(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setSuccess("");
    if (!name.trim() || !username.trim() || !password.trim()) {
      setFormError("নাম, ইউজারনেম এবং পাসওয়ার্ড আবশ্যক");
      return;
    }
    setSaving(true);
    try {
      await api.createDoctor({
        name,
        username,
        password,
        degree,
        regNo,
        chamber,
        chamberTime,
        isAdmin,
      });
      setSuccess(`নতুন ডাক্তার একাউন্ট তৈরি হয়েছে — ইউজারনেম: ${username}`);
      resetForm();
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Extra guard: even though App.jsx routing already checks isAdmin,
  // keep this here in case someone lands here in a stale session.
  if (me && !me.isAdmin) {
    return (
      <div className="min-h-screen">
        <TopBar title="ডাক্তার ব্যবস্থাপনা" onBack={() => navigate("/dashboard")} />
        <div className="max-w-lg mx-auto px-4 sm:px-6 py-10 text-center text-[13px] text-[#6B7A78]">
          এই পাতাটি শুধুমাত্র অ্যাডমিন ডাক্তারদের জন্য।
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <TopBar title="ডাক্তার ব্যবস্থাপনা" onBack={() => navigate("/dashboard")} />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        <section className="bg-white rounded-xl border border-[#E4EBE6] p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[13px] font-semibold mb-3.5" style={{ color: "#16234D" }}>
            <UserPlus size={15} className="text-[#3CAA5D]" /> নতুন ডাক্তার যোগ করুন
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <Field label="নাম">
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="ডা. নাম" />
            </Field>

            <div className="grid grid-cols-2 gap-3.5">
              <Field label="ইউজারনেম">
                <input className={inputCls} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" autoComplete="off" />
              </Field>
              <Field label="পাসওয়ার্ড (কমপক্ষে ৬ ক্যারেক্টার)">
                <input
                  type="password"
                  className={inputCls}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  autoComplete="new-password"
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <Field label="ডিগ্রি (ঐচ্ছিক)">
                <input className={inputCls} value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="এমবিবিএস, ..." />
              </Field>
              <Field label="BMDC Reg. No (ঐচ্ছিক)">
                <input className={inputCls} value={regNo} onChange={(e) => setRegNo(e.target.value)} placeholder="BMDC-..." />
              </Field>
            </div>

            <Field label="চেম্বার (ঐচ্ছিক)">
              <input className={inputCls} value={chamber} onChange={(e) => setChamber(e.target.value)} placeholder="চেম্বারের নাম ও ঠিকানা" />
            </Field>

            <Field label="চেম্বার সময় (ঐচ্ছিক)">
              <input className={inputCls} value={chamberTime} onChange={(e) => setChamberTime(e.target.value)} placeholder="যেমনঃ শনি–বৃহঃ, বিকাল ৫টা – রাত ৯টা" />
            </Field>

            <label className="flex items-center gap-2 text-[12.5px] text-[#4d5a58]">
              <input type="checkbox" checked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)} className="accent-[#0B5C34]" />
              এই ডাক্তারকে অ্যাডমিন করুন (অন্য ডাক্তার যোগ করতে পারবেন)
            </label>

            {formError && <p className="text-[12.5px] text-red-600">{formError}</p>}
            {success && <p className="text-[12.5px] text-[#0B5C34] bg-[#EAF6EE] border border-[#CDEBD6] rounded-lg px-3 py-2">{success}</p>}

            <button
              type="submit"
              disabled={saving}
              className="mt-1 rounded-xl py-2.5 text-[14px] font-semibold text-white shadow-sm disabled:opacity-70"
              style={{ background: "linear-gradient(135deg, #0B5C34, #3CAA5D)" }}
            >
              {saving ? "যোগ করা হচ্ছে..." : "ডাক্তার যোগ করুন"}
            </button>
          </form>
        </section>

        <section>
          <p className="text-[13px] font-semibold mb-3" style={{ color: "#16234D" }}>সব ডাক্তার</p>
          {loading && <p className="text-[13px] text-[#9AA6A3]">লোড হচ্ছে...</p>}
          {error && <p className="text-[13px] text-red-600">{error}</p>}
          <div className="flex flex-col gap-2.5">
            {doctors.map((d) => (
              <div key={d.id} className="bg-white rounded-xl border border-[#E4EBE6] px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#EAF6EE] flex items-center justify-center shrink-0">
                    <User size={15} className="text-[#0B5C34]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold truncate" style={{ color: "#16234D" }}>{d.name}</p>
                    <p className="text-[11.5px] text-[#6B7A78] truncate">@{d.username} {d.degree ? `· ${d.degree}` : ""}</p>
                  </div>
                </div>
                {d.isAdmin && (
                  <span className="flex items-center gap-1 text-[10.5px] font-medium text-[#0B5C34] bg-[#EAF6EE] border border-[#CDEBD6] rounded-full px-2.5 py-1 shrink-0">
                    <ShieldCheck size={11} /> অ্যাডমিন
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
