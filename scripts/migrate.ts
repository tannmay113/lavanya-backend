import { spawnSync } from "child_process";

function usage() {
  console.error("Usage: npm run db:migrate [-- <migration_name>]");
  console.error("Example: npm run db:migrate -- add_upi_fields_to_payment");
  console.error("If omitted, a name like auto_YYYYMMDD_HHMMSS will be generated.");
}

const raw = process.argv.slice(2).join(" ").trim();
const name = raw || autoName();

// Enforce a consistent migration naming convention.
// Prisma will auto-prefix with datetime (e.g. 20260528123456_<name>).
if (!/^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(name)) {
  console.error("Invalid migration name.");
  console.error("Use snake_case (lowercase letters/numbers/underscores), e.g. add_order_status");
  usage();
  process.exit(1);
}

const result = spawnSync(
  process.platform === "win32" ? "npx" : "npx",
  ["prisma", "migrate", "dev", "--name", name],
  { stdio: "inherit", shell: true }
);

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);

function autoName() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const y = d.getFullYear();
  const m = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `auto_${y}${m}${day}_${hh}${mm}${ss}`;
}

