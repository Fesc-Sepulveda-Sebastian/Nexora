# 🚀 NEXORA - Plataforma Digital B2B/B2C (MVP Fase 1)

**Nexora** es un marketplace digital *Mobile-First / PWA* diseñado para conectar de forma directa, segura, transparente y trazable a **Marcas / Pymes** con **Creadores de Contenido** (priorizando nano y micro influenciadores locales), eliminando intermediarios opacos y la fragmentación en la búsqueda, negociación y seguimiento de campañas.

---

## 🏛️ 1. Arquitectura y Stack Tecnológico

```
Nexora/
├── backend/                  # API RESTful asíncrona en FastAPI (Python 3.13)
│   ├── app/
│   │   ├── api/v1/           # Routers versionados (/api/v1)
│   │   ├── core/             # Seguridad (JWT, Bcrypt), Auditoría (RNF-11), WebSockets
│   │   ├── models/           # Modelos relacionales PostgreSQL / SQLAlchemy
│   │   ├── schemas/          # Esquemas de validación Pydantic v2 & MongoDB
│   │   ├── services/         # Recomendedor explicable, Métricas trazables, Storage S3
│   │   ├── config.py         # Configuración centralizada vía Pydantic Settings
│   │   ├── database.py       # Capa de persistencia políglota (PostgreSQL & MongoDB)
│   │   ├── main.py           # Aplicación FastAPI, Lifespan y endpoints WebSockets
│   │   └── seed_data.py      # Generador de datos semilla realistas de prueba
│   ├── tests/                # Pruebas unitarias de Reglas de Negocio (pytest)
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                 # Cliente Web PWA Mobile-First en React + TypeScript + Vite
│   ├── public/               # manifest.json, service-worker.js, favicon.svg
│   ├── src/
│   │   ├── components/       # Componentes accesibles WCAG 2.2 AA (Bottom Sheet, Cards, Wizards)
│   │   ├── context/          # AuthContext (purga RNF-21), OfflineSyncContext (detector red)
│   │   ├── db/               # IndexedDB wrapper (mediakit, drafts, outbox, 50 campañas)
│   │   ├── services/         # ApiClient (Idempotency-Key, Correlation-ID) y SyncManager
│   │   ├── views/            # Las 6 Interfaces IU-01 a IU-06
│   │   ├── types/            # Tipado TypeScript estricto
│   │   ├── App.tsx
│   │   ├── index.css         # Directivas Tailwind y utilidades touch target >= 44x44px
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml        # Orquestación con PostgreSQL, MongoDB, MinIO, Backend y Frontend
├── .env.example
└── README.md
```

### 1.1 Persistencia Políglota
1. **PostgreSQL 16:** Fuente de verdad transaccional (usuarios, perfiles, campañas, postulaciones, acuerdos con control de versiones optimista, auditoría comercial e índices).
2. **MongoDB 7.0:** Instantáneas inmutables de métricas importadas de APIs oficiales (Instagram, YouTube, TikTok) con 5 metadatos obligatorios y fallback automático en local.
3. **MinIO / Amazon S3 Compatible:** Almacenamiento seguro de entregables y evidencias mediante URLs firmadas (Presigned URLs) de corta duración con validación criptográfica SHA-256.

---

## ⚖️ 2. Cumplimiento de Reglas de Negocio (RN)

| Regla | Descripción | Implementación Técnica |
|---|---|---|
| **RN-01** | **Publicación Estricta de Campaña** | Solo pasa de `Borrador` a `Publicada` si cuenta con título, objetivo (min 10 carac.), nicho, fechas válidas (`end > start`), entregables y presupuesto > 0. |
| **RN-02** | **Confirmación de Postulación** | Postulación confirmada exclusivamente contra el servidor con `Idempotency-Key` (RNF-10). Borradores offline no reservan cupo. |
| **RN-03** | **Trazabilidad de Métricas ("Dato Conectado")** | Registro inmutable de fuente oficial, ventana temporal UTC, versión de esquema y fórmula explicada (numerador/denominador). Prohibido rotular como "100% auténtica". Datos manuales llevan insignia `Declarado`. |
| **RN-04** | **Cálculo de ROI Estimado** | Se calcula únicamente si el costo declarado es > 0. Fórmula: `((beneficio - costo) / costo) * 100`. Rótulo mandatorio de `Estimación`. |
| **RN-05** | **Reputación Bilateral** | Calificaciones (1-5 estrellas + reseña moderable) solo habilitadas cuando la colaboración está `Cerrada` (1 por cada parte). |
| **RN-06** | **Pagos Futuros Condicionados** | Sin custodia de fondos (escrow) en el MVP. Contrato de interfaz y webhook preparado para futura integración con `Stripe Connect` (RF-22). |

---

## 📱 3. Interfaces de Usuario y Diseño Mobile-First (IU-01 a IU-06)

Diseño adaptativo fluido desde `360px` hasta `1440px`, contrastes WCAG 2.2 Nivel AA y objetivos táctiles mínimos de `44x44px`:

- **IU-01 (Acceso y Autenticación):** Login y registro por rol (`Marca` / `Creador`), aceptación de términos (Habeas Data RNF-12) y credenciales demo rápidas.
- **IU-02 (Marketplace y Buscador):**
  - *Móvil:* 1 columna, tarjetas al 100%, filtros en **Bottom Sheet** deslizable.
  - *Escritorio:* Barra lateral fija del 25% + cuadrícula de 3 a 4 columnas.
  - *Recomendador Explicable (RF-26):* Insignia con criterios explícitos de coincidencia e interruptor para desactivar la personalización algorítmica.
- **IU-03 (Perfil y Media Kit del Creador):**
  - Tarjetas individuales de KPIs con insignias de fuente (`API Oficial Verificada` vs `Dato Declarado`).
  - Muestras de portafolio y botón flotante de ancho completo en móvil para "Invitar a Campaña".
- **IU-04 (Crear / Editar Campaña):**
  - Wizard progresivo de 3 pasos (`1. Información`, `2. Condiciones`, `3. Criterios`).
  - Almacenamiento local de borradores en IndexedDB (máximo 5 permitidos RNF-02).
- **IU-05 (Detalle de Campaña y Postulación):**
  - Vista completa de entregables, compensación y criterios.
  - Formulario de propuesta que congela la versión del Media Kit (RF-10) y botón de envío fijado en móvil.
- **IU-06 (Espacio de Colaboración y Dashboard de Postulantes):**
  - *Dashboard de Postulantes:* Se transforma automáticamente de tabla en escritorio a tarjetas verticales en smartphone.
  - *Espacio de Trabajo:* Barra de hitos, negociación de términos con control de versiones optimista (RF-13), chat contextual en tiempo real con WebSockets (RF-12), cargador de evidencias con SHA-256 (RF-14) y calculadora interactiva de ROI estimado (RN-04).

---

## 🔄 4. Continuidad Offline y Resolución de Conflictos (HTTP 409)

1. **Almacenamiento Local Controlado (RNF-02 / RNF-13):** `IndexedDB` almacena exclusivamente: Media Kit propio, hasta 50 campañas recientes consultadas, hasta 5 borradores locales y cola de salida (outbox). Prohibido almacenar contraseñas, tokens OAuth o evidencias privadas en almacenamiento local.
2. **Purga al Cerrar Sesión (RNF-21):** Al hacer logout se elimina inmediatamente toda caché local en IndexedDB y Service Worker.
3. **Reintento con Backoff Exponencial (RNF-19):** Al recuperar red, la cola outbox se sincroniza en `<= 60s` con jitter y cabecera `Idempotency-Key`.
4. **Resolución de Conflictos (HTTP 409 / RF-31):** Si el servidor incrementó la versión de un borrador mientras el usuario estaba offline, el sistema no sobreescribe silenciosamente ("last-write-wins" prohibido). Presenta un modal comparativo lado a lado para que el usuario decida.

---

## ⚡ 5. Puesta en Marcha

### Opción A: Despliegue con Docker Compose (Recomendado)
```bash
# 1. Clonar el repositorio y copiar variables de entorno
cp .env.example .env

# 2. Levantar los contenedores (PostgreSQL, MongoDB, MinIO, Backend, Frontend)
docker compose up -d --build

# 3. Acceder a las aplicaciones:
# - Frontend PWA: http://localhost:3000
# - Backend OpenAPI: http://localhost:8080/docs
# - MinIO Console: http://localhost:9006
```

### Opción B: Ejecución Local en Desarrollo (Zero-Config)
```bash
# 1. Backend FastAPI:
cd backend
python -m pip install -r requirements.txt
python -m app.seed_data   # Inicializa SQLite local y carga datos demo
python -m uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload

# 2. Frontend React + Vite:
cd ../frontend
npm install
npm run dev
# Abrir en el navegador: http://localhost:5173
```

---

## 🧪 6. Stack Completo de Testing (Unitario, Integración y End-to-End)

Nexora cuenta con un stack automatizado de 3 niveles para validar backend, frontend PWA/offline y flujos reales extremo a extremo en navegador:

### 6.1 Pruebas Unitarias, Seguridad e Integración Backend (Pytest + Coverage)
```bash
cd backend
python -m pytest --cov=app --cov-report=term-missing
```
*Cobertura (36 tests):* Reglas académicas y dominio (`test_guides_01_10.py`, `test_rules.py`), seguridad P0/P3 y WebSockets (`test_p0_security.py`, `test_p3_config.py`), persistencia de sesión y rehidratación (`test_auth_persistence.py`), pruebas unitarias puras de servicios (`test_unit_services.py`: Bcrypt/JWT, Storage HMAC/SHA-256, MetricsService, Recommender) y flujos completos de API/disputas/mensajería (`test_p1_flows.py`, `test_api_complete.py`, `test_p2_recommender.py`).

### 6.2 Pruebas Unitarias y de Componentes Frontend (Vitest + Testing Library + fake-indexeddb)
```bash
cd frontend
npm run test:unit        # Ejecuta la suite unitaria y de componentes
npm run test:coverage    # Ejecuta con reporte de cobertura V8
```
*Cobertura (21 tests):* `ApiClient` (`api.test.ts`), `IndexedDB` + `SyncManager` y resolución de conflictos HTTP 409 (`indexdb_and_sync.test.ts`), `AuthContext` + `IU01_Auth` (`AuthContext_IU01.test.tsx`), `CampaignWizard`, `ConflictResolutionModal`, `ROICalculatorCard`, `EvidenceUploader` (SHA-256), `KPICard` (RN-03) y controles móviles (`Components.test.tsx`, `ExtraComponents.test.tsx`).

### 6.3 Pruebas End-to-End en Navegador Real (Playwright + FastAPI + Vite)
Playwright levanta automáticamente un backend FastAPI aislado con base de datos temporal limpia (puerto `8081`) junto con Vite (puerto `5174`) y ejecuta Chromium real sin mocks:
```bash
cd frontend
npx playwright install chromium   # Solo la primera vez
npm run test:e2e                  # Ejecuta las 7 pruebas E2E headless
npm run test:e2e:ui               # Modo interactivo Playwright UI
```
*Flujos verificados (7 tests):* Errores de login inline y persistencia tras recarga, registro Habeas Data, flujo comercial completo (`Marca → Campaña → Postulación → Acuerdo → Evidencia SHA-256 → ROI RN-04 → Cierre → Calificación RN-05`), Media Kit DEMO/privacidad, modo offline real con sincronización Outbox y diseño móvil (`390x844`).

### 6.4 Ejecutar Todo el Stack en Un Solo Comando
```powershell
powershell -ExecutionPolicy Bypass -File scripts/run-all-tests.ps1
```

---

## 👥 7. Credenciales Demo Pre-cargadas

| Rol | Correo Electrónico | Contraseña | Perfil Demo |
|---|---|---|---|
| **Marca** | `marca@cucutagourmet.com` | `BrandPass123!` | Cúcuta Gourmet & Café (Gastronomía local) |
| **Creador** | `sofia@cucutafoodie.com` | `CreatorPass123!` | Sofía Castro (Nano-influencer, 8.6K followers, 6.8% Engagement) |
| **Administrador** | `admin@nexora.co` | `AdminPass123!` | Director de Calidad y Moderación Nexora |
