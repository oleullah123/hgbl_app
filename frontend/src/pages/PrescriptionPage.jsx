import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Send, Download, Printer, HeartPulse, Thermometer, Weight, Activity, FlaskConical, Loader2 } from "lucide-react";
import TopBar from "../components/TopBar";
import { Logo, LeafDivider } from "../components/Brand";
import { BRAND, todayBn } from "../brand";
import { api } from "../api/client";

export default function PrescriptionPage() {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const rxRef = useRef(null);

  const [visit, setVisit] = useState(null);
  const [patient, setPatient] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    Promise.all([api.getVisit(visitId), api.me()])
      .then(([visitData, meData]) => {
        setVisit(visitData.visit);
        setPatient(visitData.patient);
        setDoctor(meData.doctor);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [visitId]);

  async function buildPdfBlob() {
    const node = rxRef.current;
    const canvas = await html2canvas(node, { scale: 2.2, backgroundColor: "#ffffff", useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ unit: "px", format: [canvas.width, canvas.height], hotfixes: ["px_scaling"] });
    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
    return pdf.output("blob");
  }

  async function handleWhatsAppPdf() {
    setBusy(true);
    setNote("");
    try {
      const blob = await buildPdfBlob();
      const fileName = `Prescription-${(patient?.name || "patient").replace(/\s+/g, "_")}.pdf`;
      const file = new File([blob], fileName, { type: "application/pdf" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "প্রেসক্রিপশন", text: `${BRAND.name} — ${patient?.name} এর প্রেসক্রিপশন` });
        setNote("শেয়ার শিট থেকে WhatsApp বেছে নিয়ে রোগীর কাছে পাঠিয়ে দিন।");
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        const waText = `${BRAND.name} থেকে আপনার প্রেসক্রিপশন পাঠানো হলো। PDF ফাইলটি এখনই ডাউনলোড হয়েছে — এই চ্যাটে অ্যাটাচ করে পাঠিয়ে দিন।`;
        const waLink = `https://wa.me/${patient?.phone || ""}?text=${encodeURIComponent(waText)}`;
        window.open(waLink, "_blank");
        setNote("এই ব্রাউজারে সরাসরি ফাইল শেয়ার সমর্থিত নয়, তাই PDF ডাউনলোড হয়েছে ও WhatsApp চ্যাট খোলা হলো — ফাইলটি ম্যানুয়ালি অ্যাটাচ করে পাঠান।");
      }
    } catch (err) {
      setNote("PDF তৈরি করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  async function handleDownload() {
    setBusy(true);
    try {
      const blob = await buildPdfBlob();
      const fileName = `Prescription-${(patient?.name || "patient").replace(/\s+/g, "_")}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-[13px] text-[#9AA6A3]">লোড হচ্ছে...</div>;
  }
  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-[13px] text-red-600">{error}</div>;
  }

  const meds = visit?.medicines || [];

  return (
    <div className="min-h-screen pb-10">
      <TopBar title="প্রেসক্রিপশন প্রিভিউ" onBack={() => navigate(-1)} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <div
          id="rx-print"
          ref={rxRef}
          className="bg-white rounded-none sm:rounded-2xl shadow-[0_10px_40px_-12px_rgba(11,92,52,0.25)] border-2 border-[#0B5C34]/15 overflow-hidden relative"
        >
          {/* Letterhead */}
          <div
            className="relative px-6 sm:px-8 pt-6 pb-4"
            style={{ background: "linear-gradient(180deg, #F3FAF5 0%, #FFFFFF 100%)", borderBottom: "3px solid #0B5C34" }}
          >
            <div className="flex items-center gap-4">
              <Logo size={66} />
              <div className="leading-tight flex-1 min-w-0">
                <p className="text-[22px] sm:text-[25px] font-extrabold tracking-tight" style={{ color: "#0B5C34", letterSpacing: "-0.01em" }}>
                  {BRAND.name}
                </p>
                <p className="text-[12px] text-[#4d5a58] font-medium mt-0.5">{BRAND.address}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#16234D] font-medium mt-1.5">
                  <span>{BRAND.whatsapp}</span>
                  <span className="text-[#c7d3cd]">•</span>
                  <span>{BRAND.website}</span>
                  <span className="text-[#c7d3cd]">•</span>
                  <span>{BRAND.facebook}</span>
                </div>
              </div>
            </div>
            <p className="text-[10.5px] text-[#3CAA5D] font-semibold italic mt-2 text-right">{BRAND.tagline}</p>
          </div>

          {/* Doctor row */}
          <div className="px-6 sm:px-8 py-3 flex items-start justify-between gap-3 bg-[#FBFDFC] border-b border-[#E4EBE6]">
            <div>
              <p className="text-[14.5px] font-bold" style={{ color: "#16234D" }}>{doctor?.name}</p>
              <p className="text-[11px] text-[#4d5a58]">{doctor?.degree}</p>
              <p className="text-[10px] text-[#9AA6A3]">Reg. No: {doctor?.regNo}</p>
            </div>
            <div className="text-right">
              <p className="text-[10.5px] text-[#4d5a58] max-w-[160px]">{doctor?.chamber}</p>
              <p className="text-[10px] text-[#9AA6A3] mt-0.5">{doctor?.chamberTime}</p>
            </div>
          </div>

          {/* Patient strip */}
          <div className="px-6 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#DCE6DF] text-[12px]">
            <p><span className="text-[#6B7A78]">নামঃ </span><span className="font-semibold" style={{ color: "#16234D" }}>{patient?.name}</span></p>
            <p><span className="text-[#6B7A78]">বয়স/লিঙ্গঃ </span><span className="font-medium">{patient?.age} / {patient?.gender}</span></p>
            <p><span className="text-[#6B7A78]">তারিখঃ </span><span className="font-medium">{todayBn()}</span></p>
          </div>

          {/* Two-column body */}
          <div className="grid grid-cols-12 min-h-[340px]">
            <div className="col-span-4 sm:col-span-3 border-r-2 border-dotted border-[#0B5C34]/25 px-4 py-4 flex flex-col gap-4">
              {(visit.bp || visit.pulse || visit.temp || visit.weight) && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#0B5C34] mb-1.5">ভাইটালস</p>
                  <div className="flex flex-col gap-1 text-[11.5px] text-[#33403e]">
                    {visit.bp && <p className="flex items-center gap-1.5"><HeartPulse size={12} className="text-[#3CAA5D]" /> BP: {visit.bp}</p>}
                    {visit.pulse && <p className="flex items-center gap-1.5"><Activity size={12} className="text-[#3CAA5D]" /> Pulse: {visit.pulse}</p>}
                    {visit.temp && <p className="flex items-center gap-1.5"><Thermometer size={12} className="text-[#3CAA5D]" /> Temp: {visit.temp}</p>}
                    {visit.weight && <p className="flex items-center gap-1.5"><Weight size={12} className="text-[#3CAA5D]" /> Wt: {visit.weight}</p>}
                  </div>
                </div>
              )}

              {visit.complaints && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#0B5C34] mb-1">C/C</p>
                  <p className="text-[11.5px] text-[#33403e] leading-snug">{visit.complaints}</p>
                </div>
              )}

              {visit.diagnosis && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#0B5C34] mb-1">Dx</p>
                  <p className="text-[11.5px] text-[#33403e] leading-snug">{visit.diagnosis}</p>
                </div>
              )}

              {visit.investigations && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#0B5C34] mb-1 flex items-center gap-1">
                    <FlaskConical size={11} /> Ix Advised
                  </p>
                  <p className="text-[11.5px] text-[#33403e] leading-snug">{visit.investigations}</p>
                </div>
              )}
            </div>

            <div className="col-span-8 sm:col-span-9 px-5 sm:px-7 py-4 flex flex-col">
              <p className="text-[30px] leading-none font-bold mb-2" style={{ color: "#0B5C34", fontFamily: "Georgia, 'Times New Roman', serif" }}>℞</p>
              <div className="flex flex-col gap-2.5 flex-1">
                {meds.length === 0 && <p className="text-[12.5px] text-[#9AA6A3] italic">কোনো ওষুধ যোগ করা হয়নি</p>}
                {meds.map((m, i) => (
                  <div key={i} className="flex items-baseline gap-2 text-[13.5px] pb-2 border-b border-dotted border-[#E4EBE6] last:border-0">
                    <span className="text-[#9AA6A3] w-5 shrink-0">{i + 1}.</span>
                    <div>
                      <span className="font-semibold" style={{ color: "#16234D" }}>{m.name}</span>
                      <span className="text-[#6B7A78]"> — {m.dose} — {m.duration} ({m.timing})</span>
                    </div>
                  </div>
                ))}
              </div>

              {(visit.advice || visit.follow_up) && (
                <div className="mt-4 pt-3 border-t border-[#E4EBE6]">
                  {visit.advice && (
                    <div className="mb-2">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#0B5C34] mb-0.5">পরামর্শ</p>
                      <p className="text-[12.5px] text-[#33403e]">{visit.advice}</p>
                    </div>
                  )}
                  {visit.follow_up && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#0B5C34] mb-0.5">পরবর্তী সাক্ষাৎ</p>
                      <p className="text-[12.5px] text-[#33403e]">{visit.follow_up}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <LeafDivider />

          <div className="px-6 sm:px-8 py-4 flex items-end justify-between">
            <p className="text-[9.5px] text-[#9AA6A3] leading-relaxed max-w-[280px]">
              চিকিৎসকের পরামর্শ রোগীর দেওয়া তথ্যের ভিত্তিতে প্রদান করা হয়েছে। জরুরি বা গুরুতর অবস্থায় নিকটস্থ হাসপাতালে যোগাযোগ করুন।
            </p>
            <div className="text-center">
              <div className="w-32 border-b border-[#9AA6A3] mb-1" />
              <p className="text-[10.5px] text-[#6B7A78]">স্বাক্ষর ও সিল</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 mt-5">
          <button
            onClick={handleWhatsAppPdf}
            disabled={busy}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-semibold text-white shadow-sm disabled:opacity-60"
            style={{ background: "#25D366" }}
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            WhatsApp-এ PDF পাঠান
          </button>
          <button
            onClick={handleDownload}
            disabled={busy}
            className="flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-[13.5px] font-medium border border-[#E4EBE6] text-[#16234D] bg-white disabled:opacity-60"
          >
            <Download size={16} /> PDF
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-[13.5px] font-medium border border-[#E4EBE6] text-[#16234D] bg-white"
          >
            <Printer size={16} /> প্রিন্ট
          </button>
        </div>

        {note && <p className="text-[12px] text-[#0B5C34] bg-[#EAF6EE] border border-[#CDEBD6] rounded-lg px-3.5 py-2.5 mt-3">{note}</p>}

        <button onClick={() => navigate("/dashboard")} className="w-full text-center text-[12.5px] text-[#6B7A78] mt-4 hover:text-[#0B5C34]">
          তালিকায় ফিরে যান
        </button>
      </div>
    </div>
  );
}
