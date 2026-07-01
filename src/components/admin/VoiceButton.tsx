"use client";

import { Mic, MicOff } from "lucide-react";
import { useVoiceDictation } from "@/lib/hooks/useVoiceDictation";

export function VoiceButton({ onResult }: { onResult: (text: string) => void }) {
  const { supported, listening, start, stop } = useVoiceDictation(onResult);

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={listening ? stop : start}
      title="Ditar por voz"
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 ${
        listening ? "border-rose-500 bg-rose-50 text-rose-600" : "border-slate-300 text-slate-600 hover:bg-slate-50"
      }`}
    >
      {listening ? <MicOff size={20} /> : <Mic size={20} />}
    </button>
  );
}
