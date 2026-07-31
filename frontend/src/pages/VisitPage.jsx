import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, Trash2, ClipboardList, Pill, CalendarDays, Activity, Stethoscope } from "lucide-react";
import TopBar from "../components/TopBar";
import Field, { inputCls } from "../components/Field";
import { api } from "../api/client";

let idCounter = 1;
function emptyMed() {
  idCounter += 1;
  return { id: idCounter, name: "", dose: "১-০-১", duration: "৭ দিন", timing: "খাবারের পর" };
}

export default function VisitPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [complaints, setComplaints] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [investigations, setInvestigations] = useState("");
  const [bp, setBp] = useState("");
  const [pulse, setPulse] = useState("");
  const [temp, setTemp] = useState("");
  const [weight, setWeight] = useState("");
  const [advice, setAdvice] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [meds, setMeds] = useState([emptyMed()]);

  useEffect(() => {
    api
      .getPatient(patientId)
      .then((data) => {
        setPatient(data.patient);
        if (data.visits && data.visits[0]) {
          setComplaints(data.visits[0].complaints || "");
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [patientId]);

  function addMedRow() {
    setMeds([...meds, emptyMed()]);
  }
  function updateMed(id, field, value) {
    setMeds(meds.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  }
  function removeMed(id) {
    setMeds(meds.filter((m) => m.id !== id));
  }

  async function handleSubmit() {
    setError("");
    setSaving(true);
    try {
      const data = await api.createVisit({
        patientId: Number(patientId),
        complaints,
        diagnosis,
        investigations,
        bp,
        pulse,
        temp,
        weight,
        advice,
        followUp,
        medicines: meds,
      });
      navigate(`/prescription/${data.visit.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[13px] text-[#9AA6A3]">লোড হচ্ছে...</div>
    );
  }

  if (error && !patient) {
    return <div className="min-h-screen flex items-center justify-center text-[13px] text-red-600">{error}</div>;
  }

  return (
    <div className="min-h-screen pb-28">
      <TopBar title={`রোগী: ${patient?.name}`} onBack={() => navigate("/dashboard")} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        <section className="bg-white rounded-xl border border-[#E4EBE6] p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[13px] font-semibold mb-3.5" style={{ color: "#16234D" }}>
            <Activity size={15} className="text-[#3CAA5D]" /> ভাইটালস (ঐচ্ছিক)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <Field label="ব্লাড প্রেসার">
              <input className={inputCls} value={bp} onChange={(e) => setBp(e.target.value)} placeholder="১২০/৮০" />
            </Field>
            <Field label="পালস">
              <input className={inputCls} value={pulse} onChange={(e) => setPulse(e.target.value)} placeholder="৭৬/মিনিট" />
            </Field>
            <Field label="তাপমাত্রা">
              <input className={inputCls} value={temp} onChange={(e) => setTemp(e.target.value)} placeholder="৯৮.৪°F" />
            </Field>
            <Field label="ওজন">
              <input className={inputCls} value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="৬৮ কেজি" />
            </Field>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#E4EBE6] p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[13px] font-semibold mb-3.5" style={{ color: "#16234D" }}>
            <ClipboardList size={15} className="text-[#3CAA5D]" /> সমস্যা ও পর্যবেক্ষণ
          </p>
          <div className="flex flex-col gap-3.5">
            <Field label="রোগীর সমস্যা / উপসর্গ">
              <textarea
                rows={2}
                className={inputCls}
                value={complaints}
                onChange={(e) => setComplaints(e.target.value)}
                placeholder="যেমনঃ জ্বর, কাশি, গলা ব্যথা — ৩ দিন যাবত"
              />
            </Field>
            <Field label="ডায়াগনোসিস (ঐচ্ছিক)">
              <input className={inputCls} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="যেমনঃ Viral Fever" />
            </Field>
            <Field label="পরীক্ষা-নিরীক্ষার পরামর্শ (ঐচ্ছিক)">
              <input
                className={inputCls}
                value={investigations}
                onChange={(e) => setInvestigations(e.target.value)}
                placeholder="যেমনঃ CBC, Blood Sugar (Fasting)"
              />
            </Field>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#E4EBE6] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <p className="flex items-center gap-2 text-[13px] font-semibold" style={{ color: "#16234D" }}>
              <Pill size={15} className="text-[#3CAA5D]" /> ওষুধ তালিকা
            </p>
            <button onClick={addMedRow} className="flex items-center gap-1 text-[12px] font-medium text-[#0B5C34] hover:underline">
              <Plus size={14} /> ওষুধ যোগ করুন
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {meds.map((m, i) => (
              <div key={m.id} className="grid grid-cols-12 gap-2 items-center bg-[#FBFDFC] border border-[#E4EBE6] rounded-lg p-2.5">
                <span className="col-span-12 sm:col-span-1 text-[12px] text-[#9AA6A3] font-medium">{i + 1}.</span>
                <input
                  className="col-span-12 sm:col-span-4 rounded-md border border-[#E4EBE6] px-2.5 py-1.5 text-[13px] outline-none focus:border-[#3CAA5D]"
                  placeholder="ওষুধের নাম"
                  value={m.name}
                  onChange={(e) => updateMed(m.id, "name", e.target.value)}
                />
                <input
                  className="col-span-4 sm:col-span-2 rounded-md border border-[#E4EBE6] px-2 py-1.5 text-[13px] outline-none focus:border-[#3CAA5D] text-center"
                  placeholder="১-০-১"
                  value={m.dose}
                  onChange={(e) => updateMed(m.id, "dose", e.target.value)}
                />
                <input
                  className="col-span-4 sm:col-span-2 rounded-md border border-[#E4EBE6] px-2 py-1.5 text-[13px] outline-none focus:border-[#3CAA5D] text-center"
                  placeholder="৭ দিন"
                  value={m.duration}
                  onChange={(e) => updateMed(m.id, "duration", e.target.value)}
                />
                <select
                  className="col-span-3 sm:col-span-2 rounded-md border border-[#E4EBE6] px-2 py-1.5 text-[12.5px] outline-none focus:border-[#3CAA5D]"
                  value={m.timing}
                  onChange={(e) => updateMed(m.id, "timing", e.target.value)}
                >
                  <option>খাবারের পর</option>
                  <option>খাবারের আগে</option>
                  <option>খালি পেটে</option>
                </select>
                <button onClick={() => removeMed(m.id)} className="col-span-1 flex justify-end text-[#C0524A] hover:text-red-600 p-1">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#E4EBE6] p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[13px] font-semibold mb-3.5" style={{ color: "#16234D" }}>
            <CalendarDays size={15} className="text-[#3CAA5D]" /> পরামর্শ ও ফলোআপ
          </p>
          <div className="flex flex-col gap-3.5">
            <Field label="সাধারণ পরামর্শ">
              <textarea rows={2} className={inputCls} value={advice} onChange={(e) => setAdvice(e.target.value)} placeholder="যেমনঃ পর্যাপ্ত পানি পান করুন, বিশ্রাম নিন" />
            </Field>
            <Field label="পরবর্তী সাক্ষাতের তারিখ">
              <input className={inputCls} value={followUp} onChange={(e) => setFollowUp(e.target.value)} placeholder="যেমনঃ ৭ দিন পর" />
            </Field>
          </div>
        </section>

        {error && <p className="text-[13px] text-red-600">{error}</p>}
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-[#E4EBE6] px-4 sm:px-6 py-3 flex justify-center">
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="w-full max-w-3xl rounded-xl py-3 text-[14px] font-semibold text-white shadow-sm flex items-center justify-center gap-2 disabled:opacity-70"
          style={{ background: "linear-gradient(135deg, #0B5C34, #3CAA5D)" }}
        >
          <Stethoscope size={16} /> {saving ? "সংরক্ষণ হচ্ছে..." : "প্রেসক্রিপশন প্রিভিউ দেখুন"}
        </button>
      </div>
    </div>
  );
}
