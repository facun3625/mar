# Desplegar Mar en el VPS

Sigue `guia_nueva_app.md` (Documents/Apps). Esto es esa guía con los datos de este proyecto.
Nombre: `mar` · Repo: `https://github.com/facun3625/mar.git`

> Los puertos de abajo son una propuesta. **Verificá que estén libres** (Paso 0 de la guía) y actualizá la tabla de puertos.

| Qué | Propuesta |
|---|---|
| App (Next.js) | `3011` |
| DB (`mar-db`) | `5440` |

## 1. Clonar
```bash
mkdir -p /root/mar
git clone https://github.com/facun3625/mar.git /root/mar/mar
cd /root/mar/mar
```

## 2. Base de datos
```bash
docker run -d \
  --name mar-db \
  -p 5440:5432 \
  -e POSTGRES_USER=mar_user \
  -e POSTGRES_PASSWORD=<password_segura> \
  -e POSTGRES_DB=mar_db \
  -v mar_pgdata:/var/lib/postgresql/data \
  --restart unless-stopped \
  postgres:16-alpine

docker ps | grep mar-db
```

## 3. `.env`
```bash
cp .env.example .env && nano .env
```
- `DATABASE_URL="postgresql://mar_user:<password>@localhost:5440/mar_db?schema=public"`
- `SESSION_SECRET` → `openssl rand -base64 32`
- `PORT=3011`
- `UPLOAD_DIR="/root/mar/uploads"` (fuera del repo: **sobrevive a los deploys**; incluirla en los backups)

## 4. Instalar, crear tablas, crear el admin y buildear
```bash
cd /root/mar/mar
npm install                       # genera el cliente de Prisma (postinstall)
npx prisma db push                # crea las tablas
node scripts/create-admin.mjs <email-de-mar> <contraseña-min-8>
npm run build
```
> El build necesita la base levantada (paso 2) porque pre-renderiza las páginas con datos reales.

## 5. PM2
```bash
PORT=3011 pm2 start npm --name "mar" -- start
pm2 save
pm2 logs mar --lines 20 --nostream
```

## 6. Nginx
`/etc/nginx/sites-available/<dominio>` con la plantilla de la guía (`proxy_pass http://localhost:3011;`, `client_max_body_size 50M;`).

Opcional, más rápido (Nginx sirve las imágenes directo sin pasar por Node):
```nginx
location /uploads/ {
    alias /root/mar/uploads/;
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## 7. SSL
```bash
certbot --nginx -d <dominio> -d www.<dominio>
```
La cookie de sesión del admin es `secure` en producción: **el login solo funciona por HTTPS**.
Para probar antes por http, poné `COOKIE_SECURE=false` en el `.env` y sacalo después.

## Actualizar
```bash
cd /root/mar/mar
git pull origin main
npm install
npx prisma db push      # solo si cambió prisma/schema.prisma
npm run build
pm2 restart mar
```

## Cambiar la contraseña del admin
```bash
node scripts/create-admin.mjs <email> <nueva-contraseña>
```

## Pasar las imágenes a Cloudflare R2 (pendiente)
Solo hay que cambiar `saveImage()` en `src/lib/storage.ts`: subir el buffer al bucket y devolver la URL pública.
El resto del proyecto no depende de dónde estén los archivos.

## Imágenes en Cloudflare R2 (opcional)

1. En Cloudflare → R2: crear bucket, activar acceso público (dominio propio o `r2.dev`) y crear un token de API con permiso *Object Read & Write* sobre ese bucket.
2. Agregar al `.env` del servidor: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` (ver `.env.example`).
3. Reiniciar la app (`pm2 restart`). Las imágenes nuevas van a R2; las que ya estaban en disco siguen funcionando.
