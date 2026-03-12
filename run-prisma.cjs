// Lit backend/.env et passe DATABASE_URL au process Prisma sans creer prisma/.env
const path = require("path");
const fs = require("fs");
const { execSync } = require("child_process");

const backendDir = path.resolve(__dirname);
const envPath = path.join(backendDir, ".env");

if (!fs.existsSync(envPath)) {
  console.error("Fichier .env introuvable:", envPath);
  process.exit(1);
}

let content = fs.readFileSync(envPath, "utf8");
content = content.replace(/^\uFEFF/, "");

let databaseUrl = null;
const match =
  content.match(/DATABASE_URL\s*=\s*"([^"]*)"/) ||
  content.match(/DATABASE_URL\s*=\s*'([^']*)'/) ||
  content.match(/DATABASE_URL\s*=\s*(\S+)/);

if (match) databaseUrl = match[1].trim();

if (!databaseUrl) {
  console.error("DATABASE_URL manquante dans", envPath);
  process.exit(1);
}

const args = process.argv.slice(2).join(" ");
const cmd = args ? "npx prisma " + args : "npx prisma db push";

execSync(cmd, {
  stdio: "inherit",
  cwd: backendDir,
  env: {
    ...process.env,
    DATABASE_URL: databaseUrl,
  },
});
