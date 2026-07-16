import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error("Usage: node scripts/hash-password.mjs <password>");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
// Next.js's .env loader expands "$something" as a variable reference, which
// corrupts a raw bcrypt hash (it's full of "$"). Escaping each "$" as "\$"
// keeps the value literal. See the README for details.
const escaped = hash.replace(/\$/g, "\\$");

console.log("\nAdd this line to your .env file:\n");
console.log(`ADMIN_PASSWORD_HASH=${escaped}`);
console.log();
