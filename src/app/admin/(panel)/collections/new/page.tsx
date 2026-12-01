import type { Metadata } from "next";
import { CollectionForm } from "../CollectionForm";

export const metadata: Metadata = { title: "Thêm bộ sưu tập" };

export default function NewCollection() {
  return (
    <>
      <div className="admin-head">
        <h1>Thêm bộ sưu tập</h1>
      </div>
      <CollectionForm
        values={{
          slug: "",
          nameVi: "",
          nameEn: "",
          seasonVi: "",
          seasonEn: "",
          descVi: "",
          descEn: "",
          coverImage: "",
          sortOrder: 10,
          published: true,
        }}
      />
    </>
  );
}
