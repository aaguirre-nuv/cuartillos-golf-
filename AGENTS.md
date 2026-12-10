# Instrucciones para asistentes que no son Claude (Codex de ChatGPT y otros)

Las instrucciones de este proyecto están en [`CLAUDE.md`](CLAUDE.md). **Léelo entero antes de hacer nada y
síguelo como si estuviera escrito aquí**: aunque nombra a Claude, vale igual para ti. Después, lee
[`docs/organizacion-2027.md`](docs/organizacion-2027.md) y pregunta a tu persona quién es si no lo sabes
(David Sequera, Alfonso Hidalgo o Álvaro Aguirre).

Lo que no se puede saltar nunca, aunque no hayas leído nada más:

- **El repositorio es público**: lo que se sube se lee en internet, para siempre. Nunca movimientos del
  banco, cuotas, DNI, teléfonos, correos de personas ni claves. Eso va a `privado/` (ignorado por git) y a
  la base privada del Worker, con la clave del comité.
- **Al empezar cada sesión**, comprueba que `git config core.hooksPath` dice `herramientas/git-hooks` y, si
  no, ponlo. Si ese gancho frena un commit, **no uses `--no-verify`**: para y pregunta a Álvaro.
- **Trae lo último de `main` antes de empezar** (`git pull`).

Este fichero solo remite a `CLAUDE.md`, para que haya una única fuente. Creado el 2026-12-10 por si
Alfonso usa ChatGPT (Codex lee `AGENTS.md`).
