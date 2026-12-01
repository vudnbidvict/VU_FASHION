"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { checkout, type CheckoutState } from "@/app/actions/checkout";
import type { Dictionary } from "@/dictionaries";
import { formatPrice, shippingFee } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { useCart } from "./CartProvider";
import styles from "./cart.module.css";
import form from "./checkout.module.css";

type Props = { lang: Locale; t: Dictionary["checkout"]; cartT: Dictionary["cart"] };
type Field = "name" | "email" | "phone" | "address" | "city";

export function CheckoutForm({ lang, t, cartT }: Props) {
  const { items, ready, subtotal } = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(checkout, { status: "idle" });
  const errorSummary = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "redirect") {
      window.location.assign(state.url);
    } else if (state.status === "error") {
      // Move focus to the first invalid field, or to the summary for cart/payment errors.
      const firstField = (["name", "email", "phone", "address", "city"] as Field[]).find((f) => state.fieldErrors[f]);
      if (firstField) document.getElementById(`co-${firstField}`)?.focus();
      else errorSummary.current?.focus();
    }
  }, [state]);

  if (!ready) return <div className={styles.placeholder} aria-busy="true" />;
  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <p>{cartT.empty}</p>
        <Link href={`/${lang}/shop`} className="btn">
          {cartT.emptyCta}
        </Link>
      </div>
    );
  }

  const fee = shippingFee(subtotal);
  const errs = state.status === "error" ? state.fieldErrors : {};
  const formError = state.status === "error" ? state.formError : undefined;
  const values: Record<string, string> = state.status === "error" ? (state.values ?? {}) : {};
  const busy = pending || state.status === "redirect";

  const field = (name: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="field">
      <label htmlFor={`co-${name}`}>{label}</label>
      <input
        id={`co-${name}`}
        name={name}
        required
        defaultValue={values[name]}
        aria-invalid={errs[name] ? true : undefined}
        aria-describedby={errs[name] ? `co-${name}-err` : undefined}
        {...props}
      />
      {errs[name] && (
        <p id={`co-${name}-err`} className="field-error">
          {t.errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form action={action} className={styles.layout} noValidate>
      <input type="hidden" name="lang" value={lang} />
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })))}
      />

      <div className={form.fields}>
        {formError && (
          <div ref={errorSummary} tabIndex={-1} role="alert" className={form.alert}>
            {formError === "cart" ? t.errors.cart : t.errors.payment}
            {formError === "cart" && (
              <>
                {" "}
                <Link href={`/${lang}/cart`} className="text-link">
                  {cartT.title}
                </Link>
              </>
            )}
          </div>
        )}

        <fieldset className={form.group}>
          <legend>{t.contact}</legend>
          <div className="form-grid form-grid--2">
            <div className="span-2">{field("name", t.name, { autoComplete: "name", maxLength: 120 })}</div>
            {field("email", t.email, { type: "email", autoComplete: "email", inputMode: "email", maxLength: 160 })}
            {field("phone", t.phone, { type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 20 })}
          </div>
        </fieldset>

        <fieldset className={form.group}>
          <legend>{t.delivery}</legend>
          <div className="form-grid">
            {field("address", t.address, { autoComplete: "street-address", maxLength: 400 })}
            {field("city", t.city, { autoComplete: "address-level1", maxLength: 80 })}
            <div className="field">
              <label htmlFor="co-note">{t.note}</label>
              <textarea id="co-note" name="note" maxLength={1000} defaultValue={values.note} />
            </div>
          </div>
        </fieldset>
      </div>

      <aside className={styles.summary} aria-label={t.summary}>
        <h2 className={form.summaryTitle}>{t.summary}</h2>
        <ul className={form.lines}>
          {items.map((i) => (
            <li key={`${i.productId}:${i.size}`}>
              <span>
                {lang === "vi" ? i.nameVi : i.nameEn}
                <span className={form.muted}>
                  {" "}
                  · {i.size} × {i.qty}
                </span>
              </span>
              <span>{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl>
          <div>
            <dt>{cartT.subtotal}</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div>
            <dt>{cartT.shipping}</dt>
            <dd>{fee === 0 ? cartT.free : formatPrice(fee)}</dd>
          </div>
          <div className={styles.total}>
            <dt>{cartT.total}</dt>
            <dd>{formatPrice(subtotal + fee)}</dd>
          </div>
        </dl>
        <p className={form.muted}>{t.payWith}</p>
        <button type="submit" className="btn btn--block" disabled={busy} aria-busy={busy}>
          {busy ? t.paying : t.pay}
        </button>
        <p className={form.fine}>{t.secure}</p>
      </aside>
    </form>
  );
}
