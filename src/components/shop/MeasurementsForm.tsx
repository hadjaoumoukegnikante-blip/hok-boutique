"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Ruler, UserRound } from "lucide-react";
import Link from "next/link";
import { ChipGroup, Segmented } from "@/components/ui";
import { cn } from "@/lib/format";
import { measurementsFor } from "@/lib/sizes";
import type { Measurements, VariantGroup } from "@/lib/types";

/** Taille standard (S à 3XL), mes propres mesures, ou mesures envoyées sur WhatsApp. */
export type MeasureMode = "standard" | "site" | "whatsapp";

export const emptyMeasurements: Measurements = { poitrine: "", taille: "", hanches: "", longueur: "", note: "" };

const required: { key: keyof Measurements; label: string; hint: string }[] = [
  { key: "poitrine", label: "Poitrine", hint: "Au plus fort de la poitrine" },
  { key: "taille", label: "Taille", hint: "Au plus fin de la taille" },
  { key: "hanches", label: "Hanches", hint: "Au plus fort des hanches" },
  { key: "longueur", label: "Hauteur / longueur", hint: "De l'épaule au bas de la robe" },
];

export function measurementsValid(m: Measurements) {
  return required.every(({ key }) => {
    const v = Number(String(m[key] ?? "").replace(",", "."));
    return v >= 30 && v <= 250;
  });
}

/**
 * Choix de la taille d'un vêtement confectionné à la commande :
 * taille standard (avec le tableau et le repère de poids), ou mes propres mesures
 * (4 champs + remarques), ou envoi des mesures sur WhatsApp après la commande.
 */
export function SizeChooser({
  mode,
  onMode,
  sizes,
  size,
  onSize,
  value,
  onChange,
  modelInfo,
  showErrors,
}: {
  mode: MeasureMode;
  onMode: (m: MeasureMode) => void;
  sizes?: VariantGroup;
  size?: string;
  onSize: (v: string) => void;
  value: Measurements;
  onChange: (m: Measurements) => void;
  modelInfo?: string | null;
  showErrors: boolean;
}) {
  const set = (k: keyof Measurements, v: string) => onChange({ ...value, [k]: v });
  const sizeLabel = sizes?.options.find((o) => o.value === size)?.label;

  return (
    <div className="rounded-3xl bg-ecru p-4 md:p-5">
      <div className="flex items-start gap-3">
        <Ruler className="mt-0.5 size-5 shrink-0 text-brun" strokeWidth={1.5} aria-hidden />
        <div>
          <p className="text-[15px] font-semibold">Votre taille</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted">
            Taille standard ou vos propres mesures : la pièce est confectionnée pour vous.{" "}
            <Link href="/infos/guide-des-tailles" className="text-brun underline">Guide des tailles</Link>
          </p>
        </div>
      </div>

      <Segmented<MeasureMode>
        className="mt-4"
        label="Choix de la taille"
        value={mode}
        onChange={onMode}
        options={[
          { value: "standard", label: "Taille standard" },
          { value: "site", label: "Mes mesures" },
          { value: "whatsapp", label: "WhatsApp" },
        ]}
      />

      <AnimatePresence mode="wait" initial={false}>
        {mode === "standard" && (
          <motion.div key="standard" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-4">
            {sizes ? (
              <>
                <ChipGroup label="Taille" value={size} onChange={onSize} options={sizes.options.map((o) => ({ value: o.value, label: o.label, disabled: o.stock === 0 }))} />
                {showErrors && !size && <p className="mt-2 text-xs text-danger">Choisissez votre taille.</p>}
                <SizeRowCard size={sizeLabel} />
              </>
            ) : (
              <p className="text-[13px] text-muted">Tailles à venir pour ce modèle : choisissez « Mes mesures ».</p>
            )}
            {modelInfo && (
              <p className="mt-3 flex items-start gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-[13px] text-soft">
                <UserRound className="mt-0.5 size-4 shrink-0 text-brun" strokeWidth={1.6} aria-hidden />
                <span><b className="font-semibold text-encre">Le mannequin : </b>{modelInfo}</span>
              </p>
            )}
          </motion.div>
        )}

        {mode === "site" && (
          <motion.div key="site" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {required.map(({ key, label, hint }) => {
                const v = String(value[key] ?? "");
                const n = Number(v.replace(",", "."));
                const bad = showErrors && !(n >= 30 && n <= 250);
                return (
                  <div key={key} className="min-w-0">
                    <label htmlFor={`m-${key}`} className="mb-1 block text-[13px] font-medium text-soft">{label}</label>
                    <div className="relative">
                      <input
                        id={`m-${key}`}
                        inputMode="decimal"
                        value={v}
                        onChange={(e) => set(key, e.target.value)}
                        aria-invalid={bad}
                        aria-describedby={`m-${key}-h`}
                        className={cn("field bg-white pr-10", bad && "border-danger focus:border-danger focus:ring-danger/10")}
                      />
                      <span className="pointer-events-none absolute right-3.5 top-3.5 text-sm text-muted">cm</span>
                    </div>
                    <p id={`m-${key}-h`} className={cn("mt-1 text-[11px]", bad ? "text-danger" : "text-muted")}>{bad ? "Mesure requise (en cm)" : hint}</p>
                  </div>
                );
              })}
              <div className="col-span-2">
                <label htmlFor="m-note" className="mb-1 block text-[13px] font-medium text-soft">Remarques</label>
                <textarea id="m-note" rows={2} value={value.note ?? ""} onChange={(e) => set("note", e.target.value)} placeholder="Facultatif : manches, ampleur, longueur des bras…" className="field h-auto bg-white py-3" maxLength={400} />
              </div>
            </div>
          </motion.div>
        )}

        {mode === "whatsapp" && (
          <motion.p key="wa" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-4 text-[13px] leading-relaxed text-soft">
            Après la commande, un bouton vous permettra d'envoyer vos mesures sur WhatsApp avec la référence de commande. La confection démarre à réception des mesures et de l'acompte.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Mensurations, équivalence et repère de poids de la taille choisie. */
function SizeRowCard({ size }: { size?: string }) {
  const m = measurementsFor(size);
  return (
    <AnimatePresence initial={false}>
      {size && m && (
        <motion.div
          key={size}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          className="overflow-hidden"
        >
          <div className="mt-3 rounded-2xl bg-white px-4 py-3">
            <p className="text-[13px] font-semibold text-brun">Taille {size} · équivalence {m.equivalence}</p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
              {([["Poitrine", `${m.poitrine} cm`], ["Taille", `${m.taille} cm`], ["Hanches", `${m.hanches} cm`], ["Poids (repère)", m.poids]] as const).map(([k, v]) => (
                <div key={k} className="rounded-xl bg-ecru px-2 py-2">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-muted">{k}</dt>
                  <dd className="mt-0.5 text-[13px] font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[12px] text-muted">Repères indicatifs. Entre deux tailles ? Choisissez « Mes mesures » ou écrivez-nous.</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
