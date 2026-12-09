# Mar

Portfolio de branding (Next.js + Prisma + Postgres). Sitio público + panel en /admin.

- Desarrollo: `cp .env.example .env`, levantar Postgres (`docker compose up -d`), `npx prisma db push`, `npm run admin:create -- <email> <pass>`, `npm run dev`.
- Sin `DATABASE_URL` el sitio público muestra datos de ejemplo.
- Despliegue en el VPS: ver [DEPLOY.md](DEPLOY.md).
