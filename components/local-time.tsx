"use client";

import { useEffect, useState } from "react";

const formatTime = (timeZone: string) =>
  new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
    timeZoneName: "shortGeneric",
  });

export default function LocalTime(props: { timeZone?: string | null }) {
  const timeZone = props.timeZone ?? "America/Chicago";
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    setTime(formatTime(timeZone));
    const id = setInterval(() => setTime(formatTime(timeZone)), 15_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return (
    <span className="font-mono text-sm text-ink-muted">{time ?? "\u00a0"}</span>
  );
}
