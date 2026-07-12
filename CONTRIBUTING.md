# Guía de contribución

## Flujo de trabajo

1. Crea tu rama desde `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/nombre-descriptivo
   ```
2. Realiza tus cambios y agrega pruebas para cualquier funcionalidad nueva.
3. Verifica localmente antes de subir:
   ```bash
   npm run lint
   npm test
   ```
4. Sube tu rama y abre un Pull Request hacia `develop`:
   ```bash
   git push origin feature/nombre-descriptivo
   ```
5. Espera a que el workflow `ci.yml` termine en verde y solicita revisión.
6. Una vez aprobado y fusionado a `develop`, el pipeline despliega automáticamente a **staging**.
7. Cuando el equipo valide staging, se abre un Pull Request de `develop` hacia `main`. Al fusionar, se dispara el despliegue a **producción**, que requiere aprobación manual en el Environment `production`.

## Mensajes de commit

Este proyecto usa [Conventional Commits](https://www.conventionalcommits.org/) porque el versionado semántico (`semantic-release`) depende de ellos:

| Prefijo | Efecto en la versión |
|---|---|
| `fix:` | Incrementa versión de parche (1.0.0 → 1.0.1) |
| `feat:` | Incrementa versión menor (1.0.0 → 1.1.0) |
| `feat:` + `BREAKING CHANGE:` en el cuerpo | Incrementa versión mayor (1.0.0 → 2.0.0) |
| `chore:`, `docs:`, `test:`, `refactor:` | No genera nueva versión |

## Reglas de protección de ramas

- `main` y `develop` requieren Pull Request y al menos una aprobación.
- No se permite push directo ni force-push a `main` o `develop`.
- Todos los checks de `ci.yml` deben pasar antes de fusionar.
