# Despliegue en VPS con Dokploy

Guía para publicar la web estática de **Kalopsia** (landing de enlaces) en un VPS con [Dokploy](https://dokploy.com). La app corre en un contenedor Nginx **sin privilegios** escuchando en el puerto interno **8080**; Dokploy/Traefik se encarga del ruteo y del dominio.

## Estado del despliegue

| Dato | Valor |
| --- | --- |
| URL pública | `https://kalopsia.codidevs.com` |
| QR para imprimir | `qr/kalopsia-qr.png` y `qr/kalopsia-qr.svg` (se generan aparte, no se publican) |
| Repositorio | `https://github.com/VxGM/kalopsia-qr` (rama `main`) |
| App en Dokploy | Proyecto `CodidevsPage` → entorno `production` → app `Kalopsia` |
| Puerto interno | `8080` (contenedor Nginx sin privilegios, usuario `101`) |
| TLS | Cloudflare termina HTTPS (zona en modo *Flexible*), igual que el resto de apps del VPS |
| Auto-deploy | Webhook `push` de GitHub → `POST /api/deploy/<refreshToken>` de Dokploy |

> **Cloudflare en modo Flexible:** si pones `https: true` en el dominio de Dokploy, Traefik redirige HTTP→HTTPS y Cloudflare, que habla HTTP al origen, provoca un bucle de redirecciones. En este VPS el dominio va con `https: false` y el certificado lo entrega Cloudflare. Para TLS de extremo a extremo hay que cambiar la zona a *Full (strict)* y emitir certificados válidos en el origen.

## Archivos que se despliegan

| Archivo | Rol |
| --- | --- |
| `Dockerfile` | Imagen `nginxinc/nginx-unprivileged:1.27-alpine`, copia `nginx.conf` + `public/`, healthcheck en `/health`. |
| `nginx.conf` | Puerto `8080`, `/health`, gzip, cache y cabeceras de seguridad (CSP con Google Fonts + `data:` para el favicon). |
| `docker-compose.yml` | Servicio `kalopsia-qr` con `expose: ["8080"]` (sin publicar puertos en el host), `restart: unless-stopped` y healthcheck. |
| `.dockerignore` | Excluye `.git`, `*.md`, `node_modules`, `.env*`, etc. |

## Requisitos previos

1. VPS (Ubuntu 22.04/24.04 recomendado) con Docker instalado.
2. Dokploy instalado y accesible en `http://<IP-del-VPS>:3000`.
3. Un dominio (ej. `kalopsia.tudominio.com`) con un registro **A** apuntando a la IP del VPS.
4. El repositorio de este proyecto subido a GitHub/GitLab/Bitbucket.

## Instalación rápida de Dokploy (si aún no está)

```bash
curl -sSL https://dokploy.com/install.sh | sh
```

Luego entra a `http://<IP-del-VPS>:3000`, crea el usuario administrador y ve a **Settings → Server** para confirmar que Traefik está activo. Dokploy crea la red `dokploy-network`, que usa `docker-compose.yml` para enrutar el tráfico.

## Paso 1 — Crear la aplicación

### Opción A: Dockerfile (recomendada, más simple)

1. **Projects → Create Project** (ej. `kalopsia`).
2. Dentro del proyecto: **Create Service → Application**.
3. Pestaña **General**:
   - **Name**: `kalopsia-qr`
   - **Provider**: `Github` (o `Git` con la URL del repo)
   - **Repository / Branch**: tu repo y `main`
   - **Build Type**: `Dockerfile`
   - **Dockerfile Path**: `./Dockerfile`
   - **Docker Context Path**: `.`
4. Guarda y pulsa **Deploy**. Dokploy construye la imagen y levanta el contenedor.

### Opción B: Docker Compose

1. **Projects → Create Project** → **Create Service → Compose**.
2. Pestaña **General**:
   - **Name**: `kalopsia-qr`
   - **Provider / Repository / Branch**: tu repo y `main`
   - **Compose Path**: `./docker-compose.yml`
3. Guarda y pulsa **Deploy**. Dokploy ejecuta `docker compose up -d --build` con el servicio `kalopsia-qr`.

> El compose **no publica puertos en el host** (`expose: ["8080"]`). Así Traefik es el único que atiende 80/443 y no hay conflictos con otros servicios del VPS.

## Paso 2 — Dominio y HTTPS automático

En la aplicación, pestaña **Domains → Add Domain**:

| Campo | Valor |
| --- | --- |
| **Host** | `kalopsia.tudominio.com` |
| **Path** | `/` |
| **Internal Path** | `/` |
| **Container Port** (Port) | `8080` |
| **HTTPS** | activado |
| **Certificate Provider** | `Let's Encrypt` |

- En **Providers de Compose**, si Dokploy lo pide, elige el servicio `kalopsia-qr` y el puerto `8080`.
- Pulsa **Create** y luego **Deploy** para que Traefik genere el certificado.
- Si el certificado tarda: verifica que el DNS ya resuelve (`dig +short kalopsia.tudominio.com`) y que los puertos 80 y 443 están abiertos en el firewall del VPS.

Dokploy añade automáticamente el redirect HTTP → HTTPS.

## Paso 3 — Verificar el despliegue

```bash
# 1. Healthcheck del contenedor (debe devolver 200 y "ok")
curl -i https://kalopsia.tudominio.com/health

# 2. Landing con los botones de Spotify e Instagram
curl -I https://kalopsia.tudominio.com/

# 3. Cabeceras de seguridad y cache
curl -I https://kalopsia.tudominio.com/styles.css
```

Resultado esperado:

- `/health` → `HTTP/2 200`, `content-type: text/plain`, cuerpo `ok`.
- `/` → `200` con `content-security-policy`, `x-frame-options: DENY`, `x-content-type-options: nosniff`.
- `/assets/Foto-Kalopsia.jpeg` → `cache-control: public, max-age=31536000, immutable`.
- HTML/CSS → `cache-control: no-cache, must-revalidate` y `content-encoding: gzip` si el cliente envía `Accept-Encoding: gzip`.

En el panel de Dokploy el servicio debe aparecer como **Running / healthy** (el healthcheck consulta `http://127.0.0.1:8080/health` dentro del contenedor).

## Paso 4 — Imprimir el QR

El QR no se sirve desde la web. Se genera como archivo y se pega en Word:

1. Usa `qr/kalopsia-qr.png` (1394×1394 px, 590 DPI) o `qr/kalopsia-qr.svg` (vectorial).
2. En Word: **Insertar → Imágenes**. No recortes el borde blanco (zona de silencio).
3. Imprime al **100%**, sin "ajustar a página". Con 4 cm escanea de cerca; para una hoja pegada en la pared, 6 cm o más.
4. Escanea la hoja impresa con el teléfono para confirmar que abre la landing antes de pegar nada.

Para apuntar el QR a otro dominio, regenera los archivos cambiando la URL en el script de generación.

## Actualizaciones y mantenimiento

- **Nuevos cambios**: haz `git push` y Dokploy despliega solo (webhook `push` ya configurado). Si el webhook falla, pulsa **Deploy** en la app.
- **Cache de Cloudflare**: la zona reescribe el `Cache-Control` de CSS y JS a `max-age=14400`, así que un cambio puede tardar hasta 4 horas en verse. Tras desplegar, purga la cache (Cloudflare → Caching → Purge) o purga por API:

  ```bash
  curl -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/purge_cache" \
    -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
    -H "Content-Type: application/json" \
    --data '{"files":["https://kalopsia.codidevs.com/styles.css"]}'
  ```

- **Logs**: pestaña **Logs** de la aplicación (equivale a `docker logs app-transmit-haptic-panel-tqyo3c`).
- **Terminal**: pestaña **Terminal** para depurar dentro del contenedor.
- **Rollback**: pestaña **Deployments**, elige una build anterior y redeploy.

## Prueba local opcional (sin Dokploy)

```bash
docker build -t kalopsia-qr:test .
docker run --rm -p 8080:8080 kalopsia-qr:test
# Abre http://localhost:8080
```

Con Compose en local, comenta el bloque `networks:` del `docker-compose.yml` (la red `dokploy-network` solo existe en el VPS) y añade temporalmente `ports: ["8080:8080"]`.

## Problemas frecuentes

| Síntoma | Causa / solución |
| --- | --- |
| `502 Bad Gateway` en Traefik | El contenedor no está healthy o el **Container Port** no es `8080`. Revisa **Logs** y `curl` a `/health`. |
| Fuentes no cargan | La CSP solo permite `fonts.googleapis.com`/`fonts.gstatic.com`; no añadas CSP propia en Traefik que la sobrescriba. |
| Certificado Let's Encrypt falla | DNS no apunta al VPS o los puertos 80/443 están cerrados. Corrige y pulsa **Deploy** de nuevo. |
