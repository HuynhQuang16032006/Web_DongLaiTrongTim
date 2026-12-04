"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";

export default function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    toast.success(label ? `Đã sao chép ${label}!` : "Đã sao chép!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white shrink-0"
      title={label ? `Sao chép ${label}` : "Sao chép"}
      aria-label={label ? `Sao chép ${label}` : "Sao chép"}
    >
      {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} />}
    </button>
  );
}
