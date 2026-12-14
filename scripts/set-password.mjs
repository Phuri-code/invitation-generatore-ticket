// Change the password for any account in the local database.
// Usage: npm run passwd -- email@example.com "new-password"

import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { promises as fs } from "node:fs";
import path from "node:path";

const scrypt = promisify(scryptCallback);
const email = (process.argv[2] ?? "").toLowerCase().trim();
const password = process.argv[3] ?? "";

if (!email || password.length < 8) {
  console.error('Usage: npm run passwd -- email@example.com "new-password"');
  console.error("The password must be at least 8 characters.");
  process.exit(1);
}

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");
const dbFile = path.join(dataDir, "db.json");

const database = JSON.parse(await fs.readFile(dbFile, "utf8"));
const user = database.users?.find((item) => item.email?.toLowerCase() === email);

if (!user) {
  console.error(`No account found for ${email}`);
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const derived = await scrypt(password, salt, 64);
user.passwordHash = `scrypt:${salt}:${derived.toString("hex")}`;

const temporary = `${dbFile}.${process.pid}.tmp`;
await fs.writeFile(temporary, JSON.stringify(database, null, 2), "utf8");
await fs.rename(temporary, dbFile);

console.log(`Password updated for ${email}`);
