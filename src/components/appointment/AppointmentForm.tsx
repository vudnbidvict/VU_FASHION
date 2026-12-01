"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { requestAppointment, type AppointmentState } from "@/app/actions/appointment";
import type { Dictionary } from "@/dictionaries";
import { BOUTIQUES, PURPOSES, TIME_SLOTS, vnToday } from "@/lib/appointments";
import type { Locale } from "@/lib/i18n";
import styles from "./AppointmentForm.module.css";

type Props = { lang: Locale; t: Dictionary["appointment"] };
type Field = "name" | "email" | "phone" | "date" | "time" | "boutique" | "purpose";
const ORDER: Field[] = ["boutique", "purpose", "date", "time", "name", "email", "phone"];

function addDays(ymd: string, n: number) {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function AppointmentForm({ lang, t }: Props) {
  const [state, action, pending] = useActionState<AppointmentState, FormData>(requestAppointment, { status: "idle" });
  const [range, setRange] = useState<{ min: string; max: string } | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [dismissed, setDismissed] = useState<AppointmentState | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const serverRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const today = vnToday();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- date bounds depend on the visitor's clock
    setRange({ min: addDays(today, 1), max: addDays(today, 90) });
  }, []);

  useEffect(() => {
    if (state.status === "success") successRef.current?.focus();
    if (state.status === "error") {
      const first = ORDER.find((f) => state.fieldErrors[f]);
      if (first) document.getElementById(`ap-${first}`)?.focus();
      else if (state.server) serverRef.current?.focus();
    }
  }, [state]);

  if (state.status === "success" && state !== dismissed) {
    return (
      <div ref={successRef} tabIndex={-1} className={styles.success} role="status">
        <h2 className="display title-md">{t.success}</h2>
        <p>{t.successBody}</p>
        <button type="button" className="btn btn--ghost" onClick={() => {
            setDismissed(state);
            setFormKey((k) => k + 1);
          }}
        >
          {t.another}
        </button>
      </div>
    );
  }

  const errs = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : {};
  const err = (f: Field) =>
    errs[f] ? (
      <p id={`ap-${f}-err`} className="field-error">
        {t.errors[f]}
      </p>
    ) : null;
  const a11y = (f: Field) => ({
    "aria-invalid": errs[f] ? true : undefined,
    "aria-describedby": errs[f] ? `ap-${f}-err` : undefined,
  });

  return (
    <form key={formKey} action={action} className={styles.form} noValidate>
      <input type="hidden" name="lang" value={lang} />

      {state.status === "error" && state.server && (
        <p ref={serverRef} tabIndex={-1} role="alert" className={styles.alert}>
          {t.errors.server}
        </p>
      )}

      <fieldset className={styles.choices}>
        <legend>{t.boutique}</legend>
        <div
          key={`boutique-${values.boutique ?? ""}`}
          className={styles.cards}
          id="ap-boutique"
          tabIndex={-1}
          {...a11y("boutique")}
        >
          {BOUTIQUES.map((b, i) => (
            <label key={b} className={styles.card}>
              <input type="radio" name="boutique" value={b} required defaultChecked={values.boutique ? values.boutique === b : i === 0} />
              <span>{t.boutiques[b]}</span>
            </label>
          ))}
        </div>
        {err("boutique")}
      </fieldset>

      <div className="form-grid form-grid--2">
        <div className="field span-2">
          <label htmlFor="ap-purpose">{t.purpose}</label>
          <select
            key={`purpose-${values.purpose ?? ""}`}
            id="ap-purpose"
            name="purpose"
            required
            defaultValue={values.purpose ?? "fitting"}
            {...a11y("purpose")}
          >
            {PURPOSES.map((p) => (
              <option key={p} value={p}>
                {t.purposes[p]}
              </option>
            ))}
          </select>
          {err("purpose")}
        </div>

        <div className="field">
          <label htmlFor="ap-date">{t.date}</label>
          <input
            id="ap-date"
            name="date"
            type="date"
            required
            min={range?.min}
            max={range?.max}
            defaultValue={values.date}
            {...a11y("date")}
          />
          {err("date")}
        </div>

        <div className="field">
          <label htmlFor="ap-time">{t.time}</label>
          <select key={`time-${values.time ?? ""}`} id="ap-time" name="time" required defaultValue={values.time ?? ""} {...a11y("time")}>
            <option value="" disabled>
              —
            </option>
            {TIME_SLOTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {err("time")}
        </div>

        <div className="field span-2">
          <label htmlFor="ap-name">{t.name}</label>
          <input id="ap-name" name="name" autoComplete="name" required maxLength={120} defaultValue={values.name} {...a11y("name")} />
          {err("name")}
        </div>

        <div className="field">
          <label htmlFor="ap-email">{t.email}</label>
          <input id="ap-email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={160} defaultValue={values.email} {...a11y("email")} />
          {err("email")}
        </div>

        <div className="field">
          <label htmlFor="ap-phone">{t.phone}</label>
          <input id="ap-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={20} defaultValue={values.phone} {...a11y("phone")} />
          {err("phone")}
        </div>

        <div className="field span-2">
          <label htmlFor="ap-note">{t.note}</label>
          <textarea id="ap-note" name="note" maxLength={1000} defaultValue={values.note} />
        </div>
      </div>

      <button type="submit" className="btn" disabled={pending} aria-busy={pending}>
        {pending ? t.submitting : t.submit}
      </button>
    </form>
  );
}
