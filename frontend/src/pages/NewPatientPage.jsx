import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "lucide-react";
import TopBar from "../components/TopBar";
import Field, { inputCls } from "../components/Field";
import { api } from "../api/client";

export default function NewPatientPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("পুরুষ");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !phone.trim()) {
      setError("নাম এবং হোয়াটসঅ্যাপ নাম্বার আবশ্যক");
      return;
    }
    setBusy(true);
    try {
      const data = await api.createPatient({ name, age, gender, phone });
      navigate(`/visit/${data.patient.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <TopBar title="নতুন রোগী" onBack={() => navigate(-1)} />

      <div className="max-w-lg mx-auto px-4 sm:px-6 py-6">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#E4EBE6] p-4 sm:p-5 flex flex-col gap-3.5">
          <p className="flex items-center gap-2 text-[13px] font-semibold mb-1" style={{ color: "#16234D" }}>
            <User size={15} className="text-[#3CAA5D]" /> রোগীর তথ্য
          </p>

          <Field label="নাম">
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="রোগীর পূর্ণ নাম" />
          </Field>

          <div className="grid grid-cols-2 gap-3.5">
            <Field label="বয়স">
              <input className={inputCls} value={age} onChange={(e) => setAge(e.target.value)} placeholder="যেমন ৩৫" />
            </Field>
            <Field label="লিঙ্গ">
              <select className={inputCls} value={gender} onChange={(e) => setGender(e.target.value)}>
                <option>পুরুষ</option>
                <option>মহিলা</option>
                <option>অন্যান্য</option>
              </select>
            </Field>
          </div>

          <Field label="হোয়াটসঅ্যাপ নাম্বার (দেশের কোড সহ)">
            <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="৮৮০১xxxxxxxxx" />
          </Field>

          {error && <p className="text-[12.5px] text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 rounded-xl py-2.5 text-[14px] font-semibold text-white shadow-sm disabled:opacity-70"
            style={{ background: "linear-gradient(135deg, #0B5C34, #3CAA5D)" }}
          >
            {busy ? "সংরক্ষণ হচ্ছে..." : "রোগী যোগ করে কনসালটেশন শুরু করুন"}
          </button>
        </form>
      </div>
    </div>
  );
}
