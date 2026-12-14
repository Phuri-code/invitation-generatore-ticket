# Automatically re-create the demo database.
# A timestamped backup of any existing database is kept in data/backups.
import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : join(process.cwd(), "data");
const dbFile = join(dataDir, "db.json");

if (existsSync(dbFile)) {
  const backups = join(dataDir, "backups");
  mkdirSync(backups, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  copyFileSync(dbFile, join(backups, `db-${stamp}.json`));
  rmSync(dbFile);
  console.log("Existing database backed up to data/backups and removed.");
}

console.log("Demo database will be re-created on the next request (npm run dev).");
console.log("Demo account:  demo@khmervows.com / Demo1234!");
console.log("Admin account: admin@khmervows.com / Admin1234!");
