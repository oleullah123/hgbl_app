import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, User } from "lucide-react";
import { Logo, ShieldWatermark, LeafDivider } from "../components/Brand";
import { BRAND } from "../brand";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(username, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden px-4">
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(circle at 20% 15%, #E9F6EC 0%, #F2F6F3 45%, #EAF3EC 100%)" }}
      />
      <ShieldWatermark className="absolute -right-16 -top-10 w-72 h-80 text-emerald-800/[0.06]" />
      <ShieldWatermark className="absolute -left-20 bottom-0 w-72 h-80 text-emerald-800/[0.05]" />

      <div className="relative w-full max-w-sm">
        <div className="bg-white/90 backdrop-blur rounded-2xl shadow-[0_20px_60px_-15px_rgba(11,92,52,0.35)] border border-emerald-900/5 overflow-hidden">
          <div className="px-8 pt-9 pb-6 flex flex-col items-center text-center">
            <Logo size={68} />
            <h1 className="mt-3 text-[20px] font-semibold tracking-tight" style={{ color: "#16234D" }}>
              {BRAND.name}
            </h1>
            <p className="text-[12px] mt-0.5" style={{ color: "#3CAA5D" }}>{BRAND.tagline}</p>
          </div>

          <div className="px-8">
            <LeafDivider />
          </div>

          <form onSubmit={handleSubmit} className="px-8 pb-8 pt-4 flex flex-col gap-3.5">
            <p className="text-[13px] font-medium text-[#4d5a58] mb-0.5">ডাক্তার লগইন</p>

            <label className="flex items-center gap-2 rounded-xl border border-[#DCE6DF] focus-within:border-[#3CAA5D] bg-[#FBFDFC] px-3.5 py-2.5 transition-colors">
              <User size={16} className="text-[#0B5C34]/60 shrink-0" />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ইউজারনেম"
                className="w-full bg-transparent outline-none text-[14px] placeholder:text-[#9AA6A3]"
                autoComplete="username"
              />
            </label>

            <label className="flex items-center gap-2 rounded-xl border border-[#DCE6DF] focus-within:border-[#3CAA5D] bg-[#FBFDFC] px-3.5 py-2.5 transition-colors">
              <Lock size={16} className="text-[#0B5C34]/60 shrink-0" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="পাসওয়ার্ড"
                className="w-full bg-transparent outline-none text-[14px] placeholder:text-[#9AA6A3]"
                autoComplete="current-password"
              />
            </label>

            {error && <p className="text-[12.5px] text-red-600 -mt-1">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="mt-2 rounded-xl py-2.5 text-[14px] font-semibold text-white shadow-sm hover:shadow-md active:scale-[0.99] transition-all disabled:opacity-70"
              style={{ background: "linear-gradient(135deg, #0B5C34, #3CAA5D)" }}
            >
              {busy ? "লগইন হচ্ছে..." : "লগইন করুন"}
            </button>
            <p className="text-center text-[11px] text-[#9AA6A3]">
              ডেমো একাউন্টঃ ইউজারনেম <b>doctor</b>, পাসওয়ার্ড <b>password123</b>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
