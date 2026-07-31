import React from "react";
import { ArrowLeft, LogOut } from "lucide-react";
import { Logo } from "./Brand";
import { BRAND } from "../brand";

export default function TopBar({ title, onBack, onLogout, actions }) {
  return (
    <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-[#E4EBE6] px-4 sm:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2.5 min-w-0">
        {onBack && (
          <button onClick={onBack} className="p-1.5 -ml-1.5 rounded-lg hover:bg-[#F0F5F1] text-[#16234D] shrink-0">
            <ArrowLeft size={19} />
          </button>
        )}
        <Logo size={30} />
        <div className="leading-tight min-w-0">
          <p className="text-[13px] font-semibold truncate" style={{ color: "#16234D" }}>{title}</p>
          <p className="text-[10px] text-[#3CAA5D] -mt-0.5">{BRAND.short}</p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {actions}
        {onLogout && (
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 text-[12px] text-[#6B7A78] hover:text-[#0B5C34] px-2.5 py-1.5 rounded-lg hover:bg-[#F0F5F1]"
          >
            <LogOut size={14} /> লগআউট
          </button>
        )}
      </div>
    </div>
  );
}
