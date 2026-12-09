// Crea (o actualiza la contraseña de) el usuario admin.
// Uso: node scripts/create-admin.mjs <email> <contraseña (mín. 8 caracteres)>
// Lee DATABASE_URL del .env
import "dotenv/config";
import bcrypt from "bcryptjs";
import pg from "pg";
import { randomUUID } from "crypto";

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error("Uso: node scripts/create-admin.mjs <email> <contraseña (mín. 8 caracteres)>");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const hash = await bcrypt.hash(password, 10);
  await client.query(
    `INSERT INTO "AdminUser" (id, email, "passwordHash") VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash"`,
    [randomUUID(), email.trim().toLowerCase(), hash],
  );
  await client.query(`INSERT INTO "About" (id) VALUES (1) ON CONFLICT DO NOTHING`);
  console.log(`Admin listo: ${email}`);
} finally {
  await client.end();
}
