// Creates .env from .env.example with a random JWT secret. Never overwrites an existing .env.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

if (existsSync(".env")) {
  console.log(".env already exists, so nothing was changed.");
} else {
  const secret = randomBytes(48).toString("hex");
  const env = readFileSync(".env.example", "utf8").replace("JWT_SECRET=replace-me", `JWT_SECRET=${secret}`);
  writeFileSync(".env", env);
  console.log("Created .env. Now open it and set MONGODB_URI.");
}
