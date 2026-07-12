# Sistema de Gestión de Inventario con Trazabilidad

![CI](https://github.com/TU_USUARIO/gestion-inventario/actions/workflows/ci.yml/badge.svg)
![CD Staging](https://github.com/TU_USUARIO/gestion-inventario/actions/workflows/cd-staging.yml/badge.svg)
![CD Production](https://github.com/TU_USUARIO/gestion-inventario/actions/workflows/cd-production.yml/badge.svg)

Caso de estudio de la asignatura de **Gestión de Configuración de Software**: una API REST de inventario con un flujo CI/CD completo implementado en **GitHub Actions**, sin dependencias de Docker ni servicios externos de pago.

## Índice

- [Descripción](#descripción)
- [Arquitectura del pipeline](#arquitectura-del-pipeline)
- [Estrategia de ramas](#estrategia-de-ramas)
- [Instalación local](#instalación-local)
- [Endpoints de la API](#endpoints-de-la-api)
- [Convención de commits](#convención-de-commits)
- [Relación con SCM](#relación-con-scm)

## Descripción

La aplicación permite registrar productos y sus movimientos de inventario (entradas y salidas), manteniendo trazabilidad completa de cada operación. Fue elegida como caso de estudio porque exige un **control de cambios estricto**: un error en el código puede provocar información de stock incorrecta, lo que justifica un pipeline con ambientes diferenciados y aprobación manual antes de producción.

## Arquitectura del pipeline

```
Pull Request / Push
        │
        ▼
┌───────────────┐     ┌──────────────┐     ┌────────────────┐
│  ci.yml       │────▶│ cd-staging   │────▶│ cd-production   │
│  lint         │     │ (push a      │     │ (push a main,   │
│  build+test   │     │  develop)    │     │  aprobación     │
│  CodeQL       │     │              │     │  manual)        │
│  npm audit    │     └──────────────┘     └────────────────┘
└───────────────┘                                  │
                                                     ▼
                                            ┌────────────────┐
                                            │  release.yml   │
                                            │  SemVer +      │
                                            │  CHANGELOG     │
                                            └────────────────┘
```

| Workflow | Disparador | Función |
|---|---|---|
| `ci.yml` | PR y push a `feature/**`, `develop` | Lint, build, tests (matriz Node 18/20), CodeQL, `npm audit` |
| `cd-staging.yml` | push a `develop` | Empaqueta y despliega a staging automáticamente |
| `cd-production.yml` | push a `main` | Empaqueta y despliega a producción con aprobación manual |
| `release.yml` | push a `main` | Versionado semántico y generación de `CHANGELOG.md` |

## Estrategia de ramas

| Rama | Propósito | Protección |
|---|---|---|
| `main` | Producción | PR obligatorio + 1 aprobación + checks obligatorios |
| `develop` | Integración / staging | PR obligatorio + checks obligatorios |
| `feature/*` | Nuevas funcionalidades | Dispara CI |
| `hotfix/*` | Correcciones urgentes | CI completo antes de fusionar |

## Instalación local

Requisitos: Node.js 18 o superior.

```bash
git clone https://github.com/TU_USUARIO/gestion-inventario.git
cd gestion-inventario
npm install
npm run dev
```

El servidor queda disponible en `http://localhost:3000`.

Comandos disponibles:

```bash
npm run lint            # Revisa el estilo de código
npm test                # Ejecuta la suite de pruebas
npm run test:coverage   # Ejecuta pruebas con reporte de cobertura
npm run build           # Genera el artefacto en ./dist
```

## Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Verificación de salud del servicio |
| GET | `/api/products` | Lista todos los productos |
| POST | `/api/products` | Crea un producto (`name`, `sku`, `quantity`) |
| GET | `/api/products/:id` | Obtiene un producto por id |
| GET | `/api/products/:id/movements` | Historial de movimientos de un producto |
| GET | `/api/movements` | Lista todos los movimientos |
| POST | `/api/movements` | Registra un movimiento (`productId`, `type`: `ENTRADA`/`SALIDA`, `quantity`) |

Ejemplo:

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Mouse inalambrico","sku":"MOU-001","quantity":50}'
```

## Convención de commits

El proyecto usa [Conventional Commits](https://www.conventionalcommits.org/) para disparar el versionado semántico automático:

```
feat: agrega endpoint de movimientos de inventario
fix: corrige validacion de stock insuficiente
chore: actualiza dependencias
docs: actualiza README
BREAKING CHANGE: cambia el formato de respuesta de /api/products
```

## Relación con SCM

| Proceso de SCM | Implementación |
|---|---|
| Identificación de la configuración | SemVer + artefactos etiquetados con el SHA del commit |
| Control de cambios | Branch protection rules + revisión por pares |
| Contabilidad del estado | `CHANGELOG.md` y GitHub Releases automáticos |
| Auditoría y verificación | CodeQL, `npm audit`, health checks post-deploy |
| Gestión de builds y entrega | Workflows de CI/CD + `actions/upload-artifact` |

## Licencia

MIT
