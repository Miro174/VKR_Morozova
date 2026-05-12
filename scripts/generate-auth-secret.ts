import { randomBytes } from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

const envPath = join(process.cwd(), ".env");
const secret = randomBytes(32).toString("base64");

if (!existsSync(envPath)) {
  writeFileSync(envPath, `AUTH_SECRET=${secret}\n`, "utf-8");
  console.log("Created .env with AUTH_SECRET");
} else {
  let content = readFileSync(envPath, "utf-8");

  if (/^AUTH_SECRET=.+/m.test(content)) {
    console.log("AUTH_SECRET already set in .env, skipping.");
    console.log("To regenerate, clear the value first: AUTH_SECRET=");
    process.exit(0);
  }

  if (/^AUTH_SECRET=$/m.test(content)) {
    content = content.replace(/^AUTH_SECRET=$/m, `AUTH_SECRET=${secret}`);
  } else {
    content = content.trimEnd() + `\nAUTH_SECRET=${secret}\n`;
  }

  writeFileSync(envPath, content, "utf-8");
  console.log("AUTH_SECRET added to .env");
}
