# VU FASHION

Website bán hàng song ngữ (Việt/Anh) cho nhà mốt VU FASHION: lookbook, cửa hàng, giỏ hàng, thanh toán VNPay, đặt lịch hẹn riêng và trang quản trị.

**Công nghệ:** Next.js 16 (App Router, Cache Components) · Prisma 6 · MySQL (Hostinger) / SQLite (máy cá nhân) · Nodemailer (SMTP) · VNPay 2.1.0

---

## 1. Chạy trên máy cá nhân

Yêu cầu: Node.js 20.9 trở lên.

```bash
npm install
cp .env.example .env        # rồi điền các giá trị (xem mục 3)
npm run db:setup            # tạo database SQLite + dữ liệu mẫu
npm run dev                 # http://localhost:3000
```

- Mật khẩu admin: `npm run admin:hash -- "mat-khau-cua-ban"` rồi dán dòng kết quả vào `.env`.
- Trang quản trị: http://localhost:3000/admin
- Ảnh mẫu nằm sẵn trong `public/images/` (không cần Internet để hiển thị). Nếu bạn dùng ảnh từ trang ngoài và mạng chặn, đặt `NEXT_IMAGE_UNOPTIMIZED="1"` trong `.env` (chỉ trên máy cá nhân).

## 2. Cấu trúc

```
prisma/schema.prisma      Mô hình dữ liệu (MySQL). scripts/db.mjs tự tạo bản SQLite cho máy cá nhân
prisma/seed.mjs           Dữ liệu mẫu: 3 bộ sưu tập, 13 sản phẩm (ảnh tạm trong public/images)
app/[lang]/               Website khách (vi / en)
app/admin/                Trang quản trị (đăng nhập bằng ADMIN_EMAIL + mật khẩu)
app/api/vnpay/            return (khách quay lại) và ipn (VNPay báo kết quả)
app/actions/              Server actions: thanh toán, đặt lịch, quản trị
lib/                      vnpay.ts, mail.ts, orders.ts, auth.ts, data.ts (truy vấn có cache)
dictionaries/             Nội dung chữ tiếng Việt và tiếng Anh
public/fonts/             Font tự host (Noto Serif Display, Be Vietnam Pro — giấy phép OFL)
```

## 3. Biến môi trường

| Biến | Ý nghĩa |
| --- | --- |
| `DATABASE_URL` | `mysql://USER:PASSWORD@localhost:3306/DATABASE` trên Hostinger; `file:./dev.db` trên máy cá nhân |
| `SITE_URL` | Địa chỉ website, ví dụ `https://vufashion.vn` (không có `/` ở cuối) |
| `ADMIN_EMAIL` | Email đăng nhập trang quản trị |
| `ADMIN_PASSWORD_HASH` | Kết quả của `npm run admin:hash -- "..."` |
| `AUTH_SECRET` | Chuỗi ngẫu nhiên ≥ 32 ký tự |
| `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET` | Lấy từ VNPay (sandbox hoặc chính thức) |
| `VNPAY_PAYMENT_URL` | Sandbox: `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html`. Khi chạy thật: URL VNPay cấp |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Hostinger: `smtp.hostinger.com`, `465`, email tên miền và mật khẩu |
| `MAIL_FROM` | Ví dụ `VU FASHION <hello@vufashion.vn>` |
| `STORE_NOTIFY_EMAIL` | Email nhận thông báo đơn hàng / lịch hẹn mới |
| `UPLOAD_DIR` | Thư mục lưu ảnh tải lên từ admin. Trên Hostinger: để trống (tự dùng `~/vu-fashion-uploads`) hoặc đặt **đường dẫn tuyệt đối ngoài thư mục app**. Đừng dùng `./uploads`: mỗi lần deploy thư mục app bị thay mới và ảnh sẽ mất |

Không có SMTP: email chỉ được ghi log, website vẫn chạy. Không có VNPay: trang thanh toán báo lỗi rõ ràng.

## 4. Đưa lên GitHub

```bash
git branch -M main
git remote add origin https://github.com/<tai-khoan>/vu-fashion.git
git push -u origin main
```

`.env`, database SQLite và thư mục `uploads/` đã nằm trong `.gitignore`, không bị đẩy lên.

## 5. Deploy lên Hostinger (gói Business / Cloud)

1. **Tạo database MySQL:** hPanel → Websites → Databases → MySQL Databases. Ghi lại tên database, user, mật khẩu.
2. **Tạo email tên miền** (để gửi thư): hPanel → Emails.
3. **Tạo Node.js app:** hPanel → Websites → Add Website → **Node.js web app** → kết nối GitHub và chọn repo `vu-fashion`, nhánh `main`.
4. **Thiết lập build** (Hostinger tự nhận Next.js):
   - Framework: Next.js · Node.js: 20 trở lên
   - Build script: `build` (script này tự chạy `prisma generate`, đồng bộ bảng MySQL, rồi `next build`)
   - Output directory: `.next`
5. **Environment variables:** nhập toàn bộ biến ở mục 3, với `DATABASE_URL` trỏ tới MySQL vừa tạo. Không đặt `NEXT_IMAGE_UNOPTIMIZED`.
6. **Deploy.** Sau lần deploy đầu, nạp dữ liệu mẫu (tuỳ chọn) bằng SSH: `npm run db:seed`, hoặc tự thêm sản phẩm trong `/admin`.
7. **VNPay:** trong trang quản lý merchant VNPay, khai báo IPN URL: `https://<ten-mien>/api/vnpay/ipn`.

Mỗi lần push lên `main`, vào hPanel → Node.js app → **Redeploy** (hoặc bật tự động deploy nếu có).

> Hostinger luôn build Next.js ở chế độ *standalone* và tự khởi động server. Đã kiểm tra standalone + Prisma chạy được trên máy cá nhân; lần deploy thật đầu tiên vẫn cần kiểm tra lại.

## 6. Kiểm tra trước khi mở bán

- [ ] Thay ảnh mẫu (public/images, nguồn Unsplash) bằng ảnh chiến dịch thật (admin → Sản phẩm / Bộ sưu tập)
- [ ] Sửa địa chỉ nhà mốt, số điện thoại 1900 0000 trong `dictionaries/vi.ts` và `en.ts`
- [ ] Thanh toán thử bằng thẻ test VNPay sandbox, kiểm tra email xác nhận
- [ ] Chuyển `VNPAY_*` sang thông tin chính thức sau khi ký hợp đồng với VNPay
- [ ] Đặt mật khẩu admin mạnh, `AUTH_SECRET` riêng cho môi trường thật
