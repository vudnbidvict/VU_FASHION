"use server";

import { z } from "zod";
import { BOUTIQUES, isBookableDate, PURPOSES, TIME_SLOTS } from "@/lib/appointments";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import { emailLayout, escapeHtml, sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

type Field = "name" | "email" | "phone" | "date" | "time" | "boutique" | "purpose";

export type AppointmentState =
  | { status: "idle" }
  | { status: "error"; fieldErrors: Partial<Record<Field, true>>; server?: true; values: Record<string, string> }
  | { status: "success" };

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s.()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{9,11}$/)),
  boutique: z.enum(BOUTIQUES),
  purpose: z.enum(PURPOSES),
  date: z.string().refine((v) => isBookableDate(v)),
  time: z.enum(TIME_SLOTS),
  note: z.string().trim().max(1000).optional().default(""),
});

export async function requestAppointment(
  _prev: AppointmentState,
  formData: FormData,
): Promise<AppointmentState> {
  const langRaw = String(formData.get("lang") ?? "vi");
  const lang = isLocale(langRaw) ? langRaw : "vi";
  const raw = Object.fromEntries(
    ["name", "email", "phone", "boutique", "purpose", "date", "time", "note"].map((k) => [k, String(formData.get(k) ?? "")]),
  );

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<Field, true>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && key !== "note") fieldErrors[key as Field] = true;
    }
    return { status: "error", fieldErrors, values: raw };
  }

  const d = parsed.data;
  try {
    await prisma.appointment.create({
      data: {
        name: d.name,
        email: d.email,
        phone: d.phone,
        boutique: d.boutique,
        purpose: d.purpose,
        date: new Date(`${d.date}T00:00:00+07:00`),
        timeSlot: d.time,
        note: d.note,
        locale: lang,
      },
    });
  } catch (err) {
    console.error("[appointment]", err);
    return { status: "error", fieldErrors: {}, server: true, values: raw };
  }

  const t = getDictionary(lang).appointment;
  const when = `${formatDate(new Date(`${d.date}T12:00:00+07:00`), lang)}, ${d.time}`;
  const summary = `<table style="font-size:14px;line-height:1.7">
<tr><td style="padding-right:16px;color:#4d5a52">${t.boutique}</td><td>${escapeHtml(t.boutiques[d.boutique])}</td></tr>
<tr><td style="padding-right:16px;color:#4d5a52">${t.date}</td><td>${escapeHtml(when)}</td></tr>
<tr><td style="padding-right:16px;color:#4d5a52">${t.purpose}</td><td>${escapeHtml(t.purposes[d.purpose])}</td></tr>
</table>`;

  await sendMail({
    to: d.email,
    subject: lang === "vi" ? "VU FASHION đã nhận yêu cầu đặt lịch" : "VU FASHION has received your appointment request",
    html: emailLayout(t.success, `<p style="font-size:14px;line-height:1.6">${escapeHtml(t.successBody)}</p>${summary}`),
  });

  const notify = process.env.STORE_NOTIFY_EMAIL;
  if (notify) {
    const vi = getDictionary("vi").appointment;
    await sendMail({
      to: notify,
      replyTo: d.email,
      subject: `[Lịch hẹn mới] ${d.name} — ${d.date} ${d.time}`,
      html: emailLayout(
        "Yêu cầu đặt lịch mới",
        `<p style="font-size:14px;line-height:1.6">${escapeHtml(d.name)} · ${escapeHtml(d.phone)} · ${escapeHtml(d.email)}</p>
<p style="font-size:14px">${escapeHtml(vi.boutiques[d.boutique])}<br>${escapeHtml(d.date)} ${d.time}<br>${escapeHtml(vi.purposes[d.purpose])}</p>
${d.note ? `<p style="font-size:14px">Ghi chú: ${escapeHtml(d.note)}</p>` : ""}`,
      ),
    });
  }

  return { status: "success" };
}
