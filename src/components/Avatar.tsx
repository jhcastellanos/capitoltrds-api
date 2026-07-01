"use client";

import { useState } from "react";
import { initials, partyDot } from "@/lib/format";
import type { Party } from "@/lib/types";

export default function Avatar({
  name,
  party,
  src,
  size = 44,
}: {
  name: string;
  party: Party;
  src?: string | null;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full bg-slate-800 ring-2 ring-white/10"
      style={{ width: size, height: size }}
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-slate-200">
          {initials(name)}
        </div>
      )}
      <span
        className={`absolute bottom-0 right-0 h-3 w-3 rounded-full ring-2 ring-slate-950 ${partyDot[party]}`}
      />
    </div>
  );
}
