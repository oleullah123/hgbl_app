import React from "react";

export const inputCls =
  "w-full rounded-lg border border-[#E4EBE6] bg-[#FBFDFC] px-3 py-2 text-[13.5px] outline-none focus:border-[#3CAA5D] transition-colors";

export default function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11.5px] font-medium text-[#6B7A78]">{label}</label>
      {children}
    </div>
  );
}
