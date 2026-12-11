# Minigram — Arquitectura de microservicios

Minigram es una pequeña red social tipo Instagram: permite registrar usuarios, iniciar sesión, publicar imágenes con texto, ver un feed, dar likes y comentar publicaciones.

Esta fase divide la aplicación en varios servicios independientes, cada uno con su propia responsabilidad, detrás de un reverse proxy.

## Arquitectura

```text
Navegador
   |
   | HTTP :80 (Host: frontend.localhost)
   v
Traefik (reverse proxy / API gateway)
   |------------------------------|------------------------------|------------------------------|
   | /auth                        | /posts, /uploads             | /comments                    | /like
   v                              v                              v                              v
microservicio_auth           microservicio_posts           microservicio_comments         microservicio_likes
(Node.js + Express)          (Node.js + Express)           (Node.js + Express)            (Node.js + Express)
   |                              |                              |                              |
   '------------------------------+--------------+---------------+------------------------------'
                                                 |
                                                 v
                                           bbdd (PostgreSQL)

Frontend Angular (build estático servido con `serve` en el puerto 4200)
   |
   '---- servido también a través de Traefik en frontend.localhost
```

## Servicios

| Servicio | Carpeta | Responsabilidad | Ruta expuesta por Traefik |
| --- | --- | --- | --- |
| `frontend` | `frontend/` | Interfaz web Angular (SPA). Consume la API con rutas relativas. | `frontend.localhost/` (catch-all) |
| `microservicio_auth` | `4_auth/` | Registro, login y emisión de JWT. | `frontend.localhost/auth` |
| `microservicio_posts` | `3_posts/` | Crear/listar/borrar posts, subir imágenes y servir `/uploads`. | `frontend.localhost/posts`, `frontend.localhost/uploads` |
| `microservicio_comments` | `2_comments/` | Crear, listar y borrar comentarios de un post. | `frontend.localhost/comments` |
| `microservicio_likes` | `1_likes/` | Consultar, contar y alternar likes de un post. | `frontend.localhost/like` |
| `bbdd` | `bbdd/` | PostgreSQL con el esquema y datos iniciales. | No expuesta al host |
| `traefik` | (imagen oficial) | Enruta peticiones al servicio correcto según el prefijo de ruta. | `:80` (app) y `:8080` (dashboard) |

## Cómo funciona

### Enrutamiento

Traefik escucha en el puerto `80` y enruta por `Host` + `PathPrefix`:

- `frontend.localhost/auth/*` -> `microservicio_auth:3000`
- `frontend.localhost/posts/*` y `frontend.localhost/uploads/*` -> `microservicio_posts:3000`
- `frontend.localhost/comments/*` -> `microservicio_comments:3000`
- `frontend.localhost/like/*` -> `microservicio_likes:3000`
- El resto de `frontend.localhost/*` -> `frontend:4200`

El frontend usa rutas relativas (`/auth`, `/posts`, `/comments`, `/like`, `/uploads`), así que todas las llamadas pasan por Traefik sin depender de puertos internos.

### Autenticación

- El login (`POST /auth/login`) valida credenciales en PostgreSQL y devuelve un JWT.
- El frontend guarda el token en `localStorage` y lo envía en la cabecera `Authorization: Bearer <token>`.
- Los microservicios protegidos verifican el token con `jsonwebtoken` en el middleware `isAuth`.

### Microservicios y endpoints principales

**Auth (`/auth`)**
- `POST /auth/register` — crea un usuario (contraseña hasheada con `bcrypt`).
- `POST /auth/login` — devuelve `{ token }` si las credenciales son válidas.
- `GET /auth/logout` — limpia la cookie de usuario.

**Posts (`/posts`)**
- `GET /posts/feed` — devuelve el feed (requiere JWT).
- `POST /posts/upload-image` — sube una imagen con `multer` y devuelve su nombre de archivo.
- `POST /posts/create-post` — crea un post con `caption` e `image_filename`.
- `GET /posts/delete-post/:id` — elimina un post propio.

**Comments (`/comments`)**
- `GET /comments/list/:postId` — lista comentarios de un post.
- `POST /comments/create/:postId` — crea un comentario.
- `POST /comments/delete/:commentId` — borra un comentario propio.

**Likes (`/like`)**
- `GET /like/count/:postId` — número de likes.
- `GET /like/doILike/:postId` — indica si el usuario actual ha dado like.
- `GET /like/switch-like/:postId` — da o quita el like (toggle).

### Base de datos

Todos los microservicios comparten la misma base de datos PostgreSQL (`monolito`). El esquema se inicializa desde `bbdd/schema.sql` y los datos de ejemplo desde `bbdd/seed.sql` al crear el contenedor por primera vez.

Tablas: `users`, `posts`, `comments`, `likes`.

## Redes Docker

- `dmz_network`: red expuesta al reverse proxy. Conecta Traefik, el frontend y los microservicios.
- `internal_network`: red interna. Conecta los microservicios con PostgreSQL; la base de datos no queda accesible desde fuera.

## Ejecución

Requisitos: Docker y Docker Compose.

Desde la carpeta `4_microservicios`:

```sh
docker compose build
docker compose up -d
```

Abrir la aplicación:

- App: http://frontend.localhost
- Dashboard de Traefik: http://localhost:8080

Para detener los servicios:

```sh
docker compose down
```

> Nota: el esquema SQL solo se ejecuta automáticamente cuando el volumen de PostgreSQL se inicializa por primera vez. Si cambias `schema.sql` o `seed.sql` y necesitas reaplicar, elimina también el volumen con `docker compose down -v` (esto borra los datos).

## Estructura de carpetas

```text
4_microservicios/
├── 1_likes/          # Microservicio de likes
├── 2_comments/       # Microservicio de comentarios
├── 3_posts/          # Microservicio de posts e imágenes
├── 4_auth/           # Microservicio de autenticación
├── bbdd/             # schema.sql y seed.sql
├── frontend/         # Aplicación Angular
├── docker-compose.yml
└── readme.md
```

Cada microservicio sigue la misma estructura interna:

```text
src/
├── server.js         # Punto de entrada Express
├── routers/          # Rutas HTTP
├── services/         # Lógica de negocio y acceso a datos
├── middlewares/      # Auth, subida de archivos, etc.
└── database/         # Pool de conexión PostgreSQL
```
