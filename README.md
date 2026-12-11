# Minigram

Minigram es una pequeña red social tipo Instagram (usuarios, posts con imagen, comentarios y likes) usada como proyecto didáctico para ver la misma aplicación en distintas arquitecturas.

Cada carpeta contiene una versión independiente y su propio `docker-compose.yml`.

| Fase | Carpeta | Arquitectura | Dirección |
| --- | --- | --- | --- |
| 1 | `monolito-sqlite` | Express y SQLite en un contenedor | http://localhost:3000 |
| 2 | `monolito-postgres` | Express y PostgreSQL en un contenedor | http://localhost:3000 |
| 3 | `2_dos-capas` | Aplicación Express y PostgreSQL en contenedores separados | http://localhost:3000 |
| 4 | `3_tres_capas` | Interfaz Angular, API Express y PostgreSQL | http://localhost:4200 |
| 5 | `4_microservicios` | Frontend Angular + microservicios (auth, posts, comments, likes) + PostgreSQL detrás de Traefik | http://frontend.localhost |

## Cómo ejecutar una fase

Entra en la carpeta de la fase y ejecuta:

```sh
docker compose build
docker compose up -d
```

Abre la dirección indicada en la tabla y registra una cuenta.

Para cambiar de fase, ejecuta `docker compose down` en la carpeta actual y después entra en la siguiente.

> Nota: las fases 1-4 publican la app en el puerto 3000 (o 4200 en la fase 4). La fase 5 usa Traefik en el puerto 80 y se accede por `http://frontend.localhost` (el dashboard de Traefik queda en `http://localhost:8080`).

Para más detalle sobre la fase de microservicios, consulta [`4_microservicios/readme.md`](4_microservicios/readme.md).
