"use client";

import { useActionState } from "react";
import { saveProduct, type FormState } from "@/app/actions/admin";
import { CATEGORY_LABEL } from "../labels";

export type ProductFormValues = {
  id?: number;
  slug: string;
  nameVi: string;
  nameEn: string;
  descVi: string;
  descEn: string;
  materialVi: string;
  materialEn: string;
  price: number | "";
  category: string;
  sizes: string;
  stock: number;
  lookNumber: number | null;
  collectionId: number | null;
  featured: boolean;
  published: boolean;
  images: string[];
};

type Props = {
  values: ProductFormValues;
  collections: { id: number; nameVi: string }[];
  saved?: boolean;
};

export function ProductForm({ values: v, collections, saved }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, {});

  return (
    <form action={action} className="admin-form">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      {state.error && (
        <p role="alert" className="admin-alert">
          {state.error}
        </p>
      )}
      {saved && !state.error && (
        <p role="status" className="admin-ok">
          Đã lưu. Thay đổi đã hiển thị trên website.
        </p>
      )}

      <section className="admin-panel">
        <h2>Tên và mô tả</h2>
        <div className="form-grid form-grid--2">
          <div className="field">
            <label htmlFor="nameVi">Tên (tiếng Việt)</label>
            <input id="nameVi" name="nameVi" defaultValue={v.nameVi} required maxLength={160} />
          </div>
          <div className="field">
            <label htmlFor="nameEn">Tên (tiếng Anh)</label>
            <input id="nameEn" name="nameEn" defaultValue={v.nameEn} required maxLength={160} />
          </div>
          <div className="field">
            <label htmlFor="descVi">Mô tả (tiếng Việt)</label>
            <textarea id="descVi" name="descVi" defaultValue={v.descVi} rows={5} />
          </div>
          <div className="field">
            <label htmlFor="descEn">Mô tả (tiếng Anh)</label>
            <textarea id="descEn" name="descEn" defaultValue={v.descEn} rows={5} />
          </div>
          <div className="field">
            <label htmlFor="materialVi">Chất liệu (tiếng Việt)</label>
            <input id="materialVi" name="materialVi" defaultValue={v.materialVi} maxLength={200} />
          </div>
          <div className="field">
            <label htmlFor="materialEn">Chất liệu (tiếng Anh)</label>
            <input id="materialEn" name="materialEn" defaultValue={v.materialEn} maxLength={200} />
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>Giá, size và tồn kho</h2>
        <div className="form-grid form-grid--2">
          <div className="field">
            <label htmlFor="price">Giá (VND)</label>
            <input id="price" name="price" type="number" min={0} step={1000} inputMode="numeric" defaultValue={v.price} required />
          </div>
          <div className="field">
            <label htmlFor="stock">Tồn kho</label>
            <input id="stock" name="stock" type="number" min={0} inputMode="numeric" defaultValue={v.stock} required />
          </div>
          <div className="field">
            <label htmlFor="sizes">Size</label>
            <input id="sizes" name="sizes" defaultValue={v.sizes} required aria-describedby="sizes-hint" />
            <p id="sizes-hint" className="admin-hint">
              Cách nhau bằng dấu phẩy, ví dụ: XS,S,M,L. Trang sức dùng ONE.
            </p>
          </div>
          <div className="field">
            <label htmlFor="category">Danh mục</label>
            <select id="category" name="category" defaultValue={v.category} required>
              {Object.entries(CATEGORY_LABEL).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>Ảnh</h2>
        {v.images.length > 0 && (
          <div className="image-list">
            {v.images.map((src, i) => (
              <figure key={src}>
                {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                <img src={src} alt="" />
                <figcaption>Ảnh {i + 1}</figcaption>
              </figure>
            ))}
          </div>
        )}
        <div className="field">
          <label htmlFor="images">Đường dẫn ảnh, mỗi dòng một ảnh</label>
          <textarea id="images" name="images" rows={4} defaultValue={v.images.join("\n")} aria-describedby="images-hint" />
          <p id="images-hint" className="admin-hint">
            Ảnh đầu tiên là ảnh chính. Xoá một dòng để bỏ ảnh đó; đổi vị trí các dòng để đổi thứ tự ảnh.
          </p>
        </div>
        <div className="field">
          <label htmlFor="uploads">Tải ảnh mới lên</label>
          <input id="uploads" name="uploads" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple aria-describedby="uploads-hint" />
          <p id="uploads-hint" className="admin-hint">
            JPG, PNG, WebP hoặc AVIF, tối đa 8 MB mỗi ảnh. Ảnh dọc tỉ lệ 3:4 hiển thị đẹp nhất.
          </p>
        </div>
      </section>

      <section className="admin-panel">
        <h2>Hiển thị</h2>
        <div className="form-grid form-grid--2">
          <div className="field">
            <label htmlFor="slug">Đường dẫn (slug)</label>
            <input id="slug" name="slug" defaultValue={v.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" aria-describedby="slug-hint" />
            <p id="slug-hint" className="admin-hint">
              Ví dụ: ao-dai-rem-to → /vi/product/ao-dai-rem-to
            </p>
          </div>
          <div className="field">
            <label htmlFor="collectionId">Bộ sưu tập</label>
            <select id="collectionId" name="collectionId" defaultValue={v.collectionId ?? ""}>
              <option value="">— Không thuộc bộ sưu tập —</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameVi}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="lookNumber">Số look trong lookbook</label>
            <input id="lookNumber" name="lookNumber" type="number" min={1} inputMode="numeric" defaultValue={v.lookNumber ?? ""} />
          </div>
          <div>
            <label className="admin-check">
              <input type="checkbox" name="published" defaultChecked={v.published} /> Đang bán (hiển thị trên website)
            </label>
            <label className="admin-check">
              <input type="checkbox" name="featured" defaultChecked={v.featured} /> Thiết kế tiêu biểu (trang chủ)
            </label>
          </div>
        </div>
      </section>

      <div className="admin-actions">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu sản phẩm"}
        </button>
      </div>
    </form>
  );
}
