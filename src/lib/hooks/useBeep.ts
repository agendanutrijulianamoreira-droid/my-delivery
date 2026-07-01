"use client";

import { useCallback, useRef } from "react";

// Toca um bipe simples via Web Audio API — evita depender de um arquivo de
// áudio externo só para notificar um novo pedido.
export function useBeep() {
  const ctxRef = useRef<AudioContext | null>(null);

  return useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.6);
    } catch {
      // ambiente sem suporte a áudio — ignora silenciosamente
    }
  }, []);
}
