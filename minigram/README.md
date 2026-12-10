# Minigram

Cada carpeta contiene una versión independiente y su propio `docker-compose.yml`.

| Fase | Carpeta | Arquitectura | Dirección |
| --- | --- | --- | --- |
| 1 | `monolito-sqlite` | Express y SQLite en un contenedor | http://localhost:3000 |
| 2 | `monolito-postgres` | Express y PostgreSQL en un contenedor | http://localhost:3000 |
| 3 | `2_dos-capas` | Aplicación Express y PostgreSQL en contenedores separados | http://localhost:3000 |
| 4 | `3_tres_capas` | Interfaz Angular, API Express y PostgreSQL | http://localhost:4200 |

Entra en la carpeta de la fase y ejecuta:

```sh
docker compose build
docker compose up -d
```

Abre la dirección indicada y registra una cuenta. Para cambiar de fase, ejecuta `docker compose down` en la carpeta actual y después entra en la siguiente. Las cuatro fases usan el puerto 3000.
