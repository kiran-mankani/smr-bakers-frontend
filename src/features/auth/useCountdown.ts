import { useEffect, useState } from "react";

/* Seconds remaining; restart() resets it (used for "Resend code in 0:42") */
export function useCountdown(initial = 60) {
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return { left, restart: () => setLeft(initial), label: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` };
}
