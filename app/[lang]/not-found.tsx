import Link from "next/link";
import { getDictionary } from "@/dictionaries";

// Rendered inside the [lang] layout. Locale is not available to not-found
// files, so the copy is shown in both languages.
export default function NotFound() {
  const vi = getDictionary("vi").notFound;
  const en = getDictionary("en").notFound;
  return (
    <div className="wrap section" style={{ display: "grid", gap: 20, justifyItems: "start" }}>
      <h1 className="display title-xl">{vi.title}</h1>
      <p className="lead">
        {vi.body}
        <br />
        <span lang="en">{en.body}</span>
      </p>
      <Link href="/" className="btn">
        {vi.cta}
      </Link>
    </div>
  );
}
