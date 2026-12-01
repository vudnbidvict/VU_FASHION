#!/usr/bin/env node
// After `next build`: if a standalone server was produced (Hostinger always
// builds Next.js in standalone mode), copy public/ and .next/static into it.
// The standalone server.js only serves these folders when they sit next to it
// (see Next.js docs: next.config.js `output`), otherwise every /images/* and
// /fonts/* request returns 404.
import { cpSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const standalone = path.join(root, ".next", "standalone");

if (!existsSync(standalone)) {
  console.log("postbuild: no standalone output, nothing to copy");
  process.exit(0);
}

const copy = (from, to) => {
  if (!existsSync(from)) return;
  cpSync(from, to, { recursive: true, force: true });
  console.log(`postbuild: copied ${path.relative(root, from)} -> ${path.relative(root, to)}`);
};

copy(path.join(root, "public"), path.join(standalone, "public"));
copy(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"));
