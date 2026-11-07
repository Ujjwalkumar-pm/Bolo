"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { encodeHandoff, type Handoff } from "@/lib/handoff";

// QR code the doctor scans to open this card on their own phone or laptop.
export function HandoffQr({ handoff, label }: { handoff: Handoff; label: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  const key = JSON.stringify(handoff);

  useEffect(() => {
    let alive = true;
    (async () => {
      const token = await encodeHandoff(handoff);
      const url = `${window.location.origin}/doctor#${token}`;
      const out = await QRCode.toString(url, {
        type: "svg",
        errorCorrectionLevel: "L",
        margin: 1,
        color: { dark: "#0f3d3a", light: "#ffffff" },
      });
      if (alive) setSvg(out);
    })();
    return () => {
      alive = false;
    };
    // key captures every field of the handoff
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <figure className="flex flex-col items-center rounded-3xl border border-stone-200 bg-white p-5">
      {svg ? (
        <div className="h-60 w-60 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="h-60 w-60 animate-pulse rounded-xl bg-stone-100" />
      )}
      <figcaption className="mt-3 text-center text-base font-medium text-stone-700">{label}</figcaption>
    </figure>
  );
}
