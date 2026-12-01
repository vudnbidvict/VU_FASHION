export const ORDER_STATUS: Record<string, { label: string; tone?: "good" | "warn" | "bad" }> = {
  PENDING: { label: "Chờ thanh toán", tone: "warn" },
  PAID: { label: "Đã thanh toán", tone: "good" },
  FAILED: { label: "Thanh toán lỗi", tone: "bad" },
  CANCELLED: { label: "Đã huỷ", tone: "bad" },
  SHIPPED: { label: "Đang giao", tone: "good" },
  COMPLETED: { label: "Hoàn tất" },
};

export const APPT_STATUS: Record<string, { label: string; tone?: "good" | "warn" | "bad" }> = {
  NEW: { label: "Mới", tone: "warn" },
  CONFIRMED: { label: "Đã xác nhận", tone: "good" },
  DONE: { label: "Đã diễn ra" },
  CANCELLED: { label: "Đã huỷ", tone: "bad" },
};

export const CATEGORY_LABEL: Record<string, string> = {
  aodai: "Áo dài",
  evening: "Dạ hội",
  tailoring: "May đo",
  outerwear: "Áo khoác",
  dress: "Đầm",
  accessory: "Trang sức",
};

export function Badge({ map, value }: { map: typeof ORDER_STATUS; value: string }) {
  const s = map[value] ?? { label: value };
  return (
    <span className="badge" data-tone={s.tone}>
      {s.label}
    </span>
  );
}
