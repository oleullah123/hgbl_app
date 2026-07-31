import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, ShieldCheck } from "lucide-react";
import TopBar from "../components/TopBar";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";

export default function DashboardPage() {
  const { doctor, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const handle = setTimeout(() => {
      load(search);
    }, 250);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function load(q) {
    setLoading(true);
    setError("");
    try {
      const data = await api.listPatients(q);
      setPatients(data.patients);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fmtDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso.replace(" ", "T") + "Z");
    return d.toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" });
  }

  return (
    <div className="min-h-screen">
      <TopBar
        title={doctor?.name || "ড্যাশবোর্ড"}
        onLogout={logout}
        actions={
          doctor?.isAdmin && (
            <button
              onClick={() => navigate("/doctors")}
              className="flex items-center gap-1.5 text-[12px] text-[#0B5C34] hover:underline px-2.5 py-1.5 rounded-lg hover:bg-[#F0F5F1]"
            >
              <ShieldCheck size={14} /> ডাক্তার ব্যবস্থাপনা
            </button>
          )
        }
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="text-[17px] font-semibold" style={{ color: "#16234D" }}>রোগীর তালিকা</h2>
          <button
            onClick={() => navigate("/patients/new")}
            className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-medium text-white shadow-sm"
            style={{ background: "linear-gradient(135deg, #0B5C34, #3CAA5D)" }}
          >
            <Plus size={15} /> নতুন রোগী
          </button>
        </div>

        <label className="flex items-center gap-2 rounded-xl border border-[#E4EBE6] bg-white px-3.5 py-2.5 mb-5">
          <Search size={16} className="text-[#9AA6A3]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম দিয়ে খুঁজুন..."
            className="w-full bg-transparent outline-none text-[13.5px]"
          />
        </label>

        {error && <p className="text-[13px] text-red-600 mb-3">{error}</p>}

        <div className="flex flex-col gap-2.5">
          {loading && <p className="text-center text-[13px] text-[#9AA6A3] py-8">লোড হচ্ছে...</p>}

          {!loading &&
            patients.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(`/visit/${p.id}`)}
                className="text-left bg-white rounded-xl border border-[#E4EBE6] px-4 py-3.5 flex items-center justify-between gap-3 hover:border-[#3CAA5D]/50 hover:shadow-sm transition-all"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold truncate" style={{ color: "#16234D" }}>{p.name}</p>
                  <p className="text-[12px] text-[#6B7A78] mt-0.5 truncate">
                    {p.age} বছর · {p.gender} {p.lastComplaint ? `· ${p.lastComplaint}` : ""}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] text-[#9AA6A3]">সর্বশেষ ভিজিট</p>
                  <p className="text-[11.5px] text-[#3CAA5D] font-medium">{fmtDate(p.lastVisitAt)}</p>
                </div>
              </button>
            ))}

          {!loading && patients.length === 0 && (
            <p className="text-center text-[13px] text-[#9AA6A3] py-8">কোনো রোগী পাওয়া যায়নি</p>
          )}
        </div>
      </div>
    </div>
  );
}
