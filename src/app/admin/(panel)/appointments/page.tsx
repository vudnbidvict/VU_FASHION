import type { Metadata } from "next";
import Link from "next/link";
import { setAppointmentStatus } from "@/app/actions/admin";
import { getDictionary } from "@/dictionaries";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { APPT_STATUS, Badge } from "../labels";

export const metadata: Metadata = { title: "Lịch hẹn" };

export default async function AppointmentsAdmin({ searchParams }: PageProps<"/admin/appointments">) {
  const { status } = await searchParams;
  const filter = typeof status === "string" && status in APPT_STATUS ? status : undefined;
  const t = getDictionary("vi").appointment;
  const items = await prisma.appointment.findMany({
    where: filter ? { status: filter } : {},
    orderBy: [{ date: "asc" }, { timeSlot: "asc" }],
    take: 300,
  });
  const back = filter ? `/admin/appointments?status=${filter}` : "/admin/appointments";

  return (
    <>
      <div className="admin-head">
        <h1>Lịch hẹn</h1>
      </div>
      <nav className="filter-tabs" aria-label="Lọc theo trạng thái">
        <Link href="/admin/appointments" aria-current={!filter ? "page" : undefined}>
          Tất cả
        </Link>
        {Object.entries(APPT_STATUS).map(([key, s]) => (
          <Link key={key} href={`/admin/appointments?status=${key}`} aria-current={filter === key ? "page" : undefined}>
            {s.label}
          </Link>
        ))}
      </nav>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Ngày giờ</th>
              <th>Khách</th>
              <th>Liên hệ</th>
              <th>Nhà mốt</th>
              <th>Mục đích</th>
              <th>Ghi chú</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={7}>Không có lịch hẹn nào{filter ? " ở trạng thái này" : ""}.</td>
              </tr>
            )}
            {items.map((a) => (
              <tr key={a.id}>
                <td style={{ whiteSpace: "nowrap" }}>
                  {formatDate(a.date, "vi")}
                  <br />
                  {a.timeSlot}
                </td>
                <td>{a.name}</td>
                <td>
                  <a href={`tel:${a.phone}`}>{a.phone}</a>
                  <br />
                  <a href={`mailto:${a.email}`}>{a.email}</a>
                </td>
                <td>{a.boutique === "hanoi" ? "Hà Nội" : "TP. HCM"}</td>
                <td>{t.purposes[a.purpose] ?? a.purpose}</td>
                <td style={{ maxWidth: 260, whiteSpace: "pre-wrap" }}>{a.note || "—"}</td>
                <td>
                  <form action={setAppointmentStatus} className="inline-form">
                    <input type="hidden" name="id" value={a.id} />
                    <input type="hidden" name="back" value={back} />
                    <Badge map={APPT_STATUS} value={a.status} />
                    <label htmlFor={`st-${a.id}`} className="visually-hidden">
                      Đổi trạng thái
                    </label>
                    <select id={`st-${a.id}`} name="status" defaultValue={a.status}>
                      {Object.entries(APPT_STATUS).map(([key, s]) => (
                        <option key={key} value={key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="btn btn-small">
                      Lưu
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
