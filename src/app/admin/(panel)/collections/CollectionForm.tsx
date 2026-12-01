"use client";

import { useActionState } from "react";
import { saveCollection, type FormState } from "@/app/actions/admin";

export type CollectionFormValues = {
  id?: number;
  slug: string;
  nameVi: string;
  nameEn: string;
  seasonVi: string;
  seasonEn: string;
  descVi: string;
  descEn: string;
  coverImage: string;
  sortOrder: number;
  published: boolean;
};

export function CollectionForm({ values: v, saved }: { values: CollectionFormValues; saved?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCollection, {});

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
        <h2>Nội dung</h2>
        <div className="form-grid form-grid--2">
          <div className="field">
            <label htmlFor="nameVi">Tên (tiếng Việt)</label>
            <input id="nameVi" name="nameVi" defaultValue={v.nameVi} required maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="nameEn">Tên (tiếng Anh)</label>
            <input id="nameEn" name="nameEn" defaultValue={v.nameEn} required maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="seasonVi">Mùa (tiếng Việt)</label>
            <input id="seasonVi" name="seasonVi" defaultValue={v.seasonVi} maxLength={80} placeholder="Thu Đông 2026" />
          </div>
          <div className="field">
            <label htmlFor="seasonEn">Mùa (tiếng Anh)</label>
            <input id="seasonEn" name="seasonEn" defaultValue={v.seasonEn} maxLength={80} placeholder="Autumn Winter 2026" />
          </div>
          <div className="field">
            <label htmlFor="descVi">Giới thiệu (tiếng Việt)</label>
            <textarea id="descVi" name="descVi" defaultValue={v.descVi} rows={5} />
          </div>
          <div className="field">
            <label htmlFor="descEn">Giới thiệu (tiếng Anh)</label>
            <textarea id="descEn" name="descEn" defaultValue={v.descEn} rows={5} />
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>Ảnh bìa</h2>
        {v.coverImage && (
          <div className="image-list">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
              <img src={v.coverImage} alt="" />
              <figcaption>Ảnh hiện tại</figcaption>
            </figure>
          </div>
        )}
        <div className="field">
          <label htmlFor="coverImage">Đường dẫn ảnh bìa</label>
          <input id="coverImage" name="coverImage" defaultValue={v.coverImage} />
        </div>
        <div className="field">
          <label htmlFor="uploads">Hoặc tải ảnh mới lên (thay ảnh hiện tại)</label>
          <input id="uploads" name="uploads" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
          <p className="admin-hint">Ảnh ngang hoặc dọc chất lượng cao, tối đa 8 MB.</p>
        </div>
      </section>

      <section className="admin-panel">
        <h2>Hiển thị</h2>
        <div className="form-grid form-grid--2">
          <div className="field">
            <label htmlFor="slug">Đường dẫn (slug)</label>
            <input id="slug" name="slug" defaultValue={v.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
          </div>
          <div className="field">
            <label htmlFor="sortOrder">Thứ tự hiển thị</label>
            <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={v.sortOrder} />
          </div>
          <label className="admin-check">
            <input type="checkbox" name="published" defaultChecked={v.published} /> Hiển thị trên website
          </label>
        </div>
      </section>

      <div className="admin-actions">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu bộ sưu tập"}
        </button>
      </div>
    </form>
  );
}
