import type { Fields } from "@/lib/intake";

const FACES = ["🙂", "😐", "😕", "😣", "😫"];
// The model sometimes fills empty fields with "not asked" etc. Hide those rows.
export const NOT_SAID = /^(not (asked|mentioned|discussed|reported|stated|known|applicable)|unknown|n\/?a|null|none mentioned|-)\.?$/i;

export function cardRows(fields: Fields): [string, string][] {
  const rows: [string, string | null | undefined][] = [
    ["Family member speaking", fields.speaker],
    ["Main complaint", fields.complaint],
    ["Since", fields.duration],
    ["Severity", fields.severity ? `${fields.severity} / 5 ${FACES[fields.severity - 1]}` : null],
    ["Other symptoms", fields.associated?.length ? fields.associated.join(", ") : null],
    ["Taking now", fields.medicines],
    ["Allergies", fields.allergies],
    ["Pregnancy", fields.pregnancy],
    ["Age", fields.age],
    ["Notes", fields.notes],
  ];
  return rows.filter(
    (r): r is [string, string] =>
      Boolean(r[1]) &&
      !NOT_SAID.test(String(r[1]).trim()) &&
      !(r[0] === "Notes" && /^(none|no notes?|nil)\.?$/i.test(String(r[1]).trim())),
  );
}

export function cardText(fields: Fields, redFlags: string[], langName: string, time: string, confirmed = false): string {
  return [
    `Boloo intake · ${time} · spoke ${langName}`,
    confirmed ? "Patient confirmed this summary." : null,
    redFlags.length ? `DANGER SIGN: ${redFlags.join(", ")}` : null,
    ...cardRows(fields).map(([k, v]) => `${k}: ${v}`),
    fields.patientQuote ? `In their words: "${fields.patientQuote}"` : null,
    "Not a diagnosis.",
  ]
    .filter(Boolean)
    .join("\n");
}

type Props = {
  fields: Fields;
  redFlags: string[];
  langName: string;
  langCode: string;
  time: string;
  preparing?: boolean;
  preparingText?: string;
  confirmed?: boolean;
};

export function CardBody({ fields, redFlags, langName, langCode, time, preparing, preparingText, confirmed }: Props) {
  const rows = cardRows(fields);
  return (
    <article className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm print:shadow-none">
      <header className="flex items-baseline justify-between border-b border-dashed border-stone-200 pb-3">
        <h1 className="text-lg font-semibold text-stone-900">For the doctor</h1>
        <span className="text-sm text-stone-500">
          {time} · {langName}
        </span>
      </header>

      {redFlags.length > 0 && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-base font-semibold text-red-800">
          Danger sign reported: {redFlags.join(", ")}
        </p>
      )}

      {confirmed && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
          ✓ Patient confirmed this summary
        </p>
      )}

      {preparing && <p className="mt-4 animate-pulse text-base text-stone-500">{preparingText}</p>}

      <dl className="mt-3 divide-y divide-stone-100">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5">
            <dt className="text-sm text-stone-500">{k}</dt>
            <dd className="text-base font-medium text-stone-900">{v}</dd>
          </div>
        ))}
      </dl>

      {fields.patientQuote && (
        <blockquote className="mt-4 border-l-4 border-amber-400 pl-4 text-lg text-stone-800" lang={langCode}>
          &ldquo;{fields.patientQuote}&rdquo;
          <span className="mt-1 block text-sm text-stone-500">In the patient&apos;s own words</span>
        </blockquote>
      )}
    </article>
  );
}
