# 🚀 NEXORA — Plataforma Digital de Influencer Marketing / Influencer Marketing Platform

> **Proyecto Académico / Academic Project:** NEXORA (MVP Fase 1 & Guías 01 a 11 / Unit 3)  
> **Institución / Institution:** Fundación de Estudios Superiores Comfanorte (FESC)  
> **Asignatura / Course:** Diseño Funcional (Unidad 3 — Guía de Aprendizaje N.º 11) / Functional Design  
> **Estudiante / Student:** Sebastian Sepulveda  
> **Fecha / Date:** Noviembre 2026 / November 2026  
> **Repositorio Oficial / Official Repository:** [https://github.com/Fesc-Sepulveda-Sebastian/Nexora.git](https://github.com/Fesc-Sepulveda-Sebastian/Nexora.git)  

---

### 🌐 Selecciona tu idioma / Select your language:
- [🇪🇸 **Ir a la Versión en Español**](#-parte-i-documentación-técnica-en-español)
- [🇺🇸 **Jump to the English Version**](#-part-ii-complete-technical-documentation-in-english)

---

## 🇪🇸 PARTE I: DOCUMENTACIÓN TÉCNICA EN ESPAÑOL

### 1. Información General y Objetivos
**NEXORA** es un marketplace digital transaccional *Mobile-First / PWA* diseñado para conectar de forma transparente, directa y trazable a **Marcas / Pymes** con **Creadores de Contenido** (priorizando nano y micro influenciadores locales). El sistema elimina la intermediación opaca y la fragmentación en la cotización, negociación, entrega de evidencias y liquidación de pagos.

#### Objetivos Clave:
- **Diseño Funcional Integrado:** Demostrar la aplicación real y articulada de los **23 conceptos nucleares de programación** (Fundamentos, Estructuras Repetitivas y de Datos, Subalgoritmos, Manejo de Archivos y POO) dentro de un aplicativo comercial en producción.
- **Transparencia Financiera:** Parametrización estricta de presupuestos mínimos ($100 USD), umbrales de seguidores (5,000 seg.) y cálculo dinámico de comisiones y retorno de inversión (ROI).
- **Seguridad y Confianza:** Verificación criptográfica de evidencias de entrega mediante hashes SHA-256, contratos de custodia condicionada (Escrow) y control de acceso basado en roles (RBAC).
- **Resiliencia Operativa:** Arquitectura desacoplada con backend asíncrono en FastAPI, frontend reactivo en React + Vite, soporte offline con IndexedDB y serialización bidireccional en archivos planos y libros de cálculo Excel con `openpyxl`.

---

### 2. Estructura del Proyecto y Árbol de Carpetas

```text
Nexora/
├── backend/                           # API RESTful asíncrona, lógica pura y prototipo de consola
│   ├── app/
│   │   ├── api/                       # Controladores y endpoints REST de FastAPI (/api/v1)
│   │   │   ├── v1/
│   │   │   │   ├── applications.py    # Postulaciones de creadores a campañas
│   │   │   │   ├── auth.py            # Autenticación JWT y consentimiento de privacidad
│   │   │   │   ├── campaigns.py       # CRUD y filtros de campañas publicitarias
│   │   │   │   ├── collaborations.py  # Acuerdos, hitos, entrega de evidencias y ROI
│   │   │   │   ├── disputes.py        # Resolución de conflictos y mediación arbitral
│   │   │   │   ├── messages.py        # Mensajería interna y notificaciones
│   │   │   │   ├── ratings.py         # Calificación bilateral (1 a 5 estrellas)
│   │   │   │   ├── recommendations.py # Algoritmo de recomendación explicable
│   │   │   │   ├── storage.py         # Subida y verificación de evidencias por hash
│   │   │   │   └── users.py           # Perfiles de usuario y solicitudes ARCO
│   │   │   └── deps.py                # Inyección de dependencias y guards de rol
│   │   ├── core/                      # Seguridad, hashing de contraseñas y middleware
│   │   │   ├── audit_middleware.py    # Registro inmutable de eventos de auditoría (RNF-11)
│   │   │   ├── security.py            # Hashing Bcrypt (límite 72B) y tokens JWT
│   │   │   └── websocket_manager.py   # WebSockets para mensajería en tiempo real
│   │   ├── domain/                    # Dominio puro e inmutable de negocio (Guías 01 a 11)
│   │   │   ├── __init__.py            # Exportaciones de dominio (POO, persistencia y Excel)
│   │   │   ├── excel_manager.py       # Exportación e importación Excel con openpyxl
│   │   │   ├── models.py              # POO: Campana, CampanaPremium, @property y dunders
│   │   │   ├── nexora_rules.py        # 25+ funciones puras de negocio (Guías 01 a 10)
│   │   │   └── persistencia.py        # Persistencia plana con with-open y control de errores
│   │   ├── models/                    # Modelos relacionales SQLModel (User, Campaign, etc.)
│   │   ├── schemas/                   # Esquemas de validación y transferencia Pydantic
│   │   ├── services/                  # Servicios de infraestructura (S3, métricas, recommender)
│   │   ├── guias_cli.py               # Interfaz interactiva de consola (Menú Guías 01 a 11)
│   │   ├── main.py                    # Configuración de FastAPI, CORS y routers
│   │   └── seed_data.py               # Inicialización de usuarios y campañas demo
│   ├── data_ejemplo/                  # Datasets reales complementarios de la Guía 11
│   │   ├── auditoria_nexora_ejemplo.txt   # Registro plano de eventos del sistema
│   │   ├── campanas_nexora_ejemplo.json   # Catálogo serializado de campañas
│   │   └── catalogo_campanas_ejemplo.xlsx # Libro Excel generado con openpyxl
│   ├── tests/                         # Suite automatizada de pruebas del backend (51 tests)
│   │   ├── test_api_complete.py       # Pruebas de integración de la API REST
│   │   ├── test_guia_11.py            # 15 tests unitarios para POO, Excel y Archivos
│   │   ├── test_guides_01_10.py       # Pruebas académicas de los algoritmos de Guías 01–10
│   │   ├── test_p0_security.py        # Pruebas de seguridad, RBAC y hashing
│   │   └── test_unit_services.py      # Pruebas unitarias de servicios de negocio
│   ├── programa_NEXORA.py             # Punto de entrada académico unificado (Guía 05/11)
│   ├── pytest.ini                     # Configuración de pytest y marcadores
│   └── requirements.txt               # Dependencias de producción (incluye openpyxl)
├── frontend/                          # Aplicación web cliente React 18 + PWA Offline
│   ├── public/                        # Activos estáticos y service-worker.js
│   ├── src/
│   │   ├── components/                # Componentes reutilizables de UI (WCAG 2.2 AA)
│   │   │   ├── campaign-wizard/       # Asistente de 3 pasos para crear campañas
│   │   │   ├── collaboration/         # Hitos, subida de evidencia SHA-256 y ROI
│   │   │   ├── common/                # Navbar, BottomNav, OfflineBanner, KPICard
│   │   │   ├── marketplace/           # Tarjetas de campaña, creadores y filtros móviles
│   │   │   └── mediakit/              # Tarjetas de analítica, snapshots y badges
│   │   ├── context/                   # Manejo de estado global en React
│   │   │   ├── AuthContext.tsx        # Sesión JWT persistente y quick-start demo
│   │   │   └── OfflineSyncContext.tsx # Detección online/offline y cola outbox
│   │   ├── db/
│   │   │   └── indexdb.ts             # Almacenamiento local IndexedDB (5 borradores)
│   │   ├── services/
│   │   │   ├── api.ts                 # Cliente HTTP con interceptores y WebSockets
│   │   │   └── syncManager.ts         # Sincronización automática de mutaciones
│   │   ├── types/
│   │   │   └── index.ts               # Tipos TypeScript compartidos con el backend
│   │   ├── views/                     # Vistas principales del flujo de usuario (IU)
│   │   │   ├── IU01_Auth.tsx          # Autenticación, registro y Habeas Data
│   │   │   ├── IU02_Marketplace.tsx   # Marketplace de campañas con filtros
│   │   │   ├── IU03_MediaKit.tsx      # Media Kit de creadores con métricas
│   │   │   ├── IU04_CampaignWizard.tsx# Wizard offline/online de publicación
│   │   │   ├── IU05_CampaignDetail.tsx# Detalle de campaña y botón de postulación
│   │   │   └── IU06_Collaboration.tsx # Panel de colaboración, chat y calificaciones
│   │   ├── App.tsx                    # Enrutador principal de la aplicación
│   │   └── main.tsx                   # Punto de entrada y montaje en el DOM
│   ├── tests/                         # Pruebas unitarias y de componentes (Vitest)
│   ├── e2e/                           # Pruebas End-to-End en navegador real (Playwright)
│   ├── package.json                   # Dependencias de Node.js y scripts de prueba
│   ├── vite.config.ts                 # Configuración del servidor de desarrollo y proxy
│   └── vitest.config.ts               # Configuración de pruebas Vitest
├── scripts/
│   └── run-all-tests.ps1              # Script PowerShell para ejecutar toda la suite de tests
├── DOCUMENTACION_TECNICA.md           # Archivo duplicado para entrega académica
└── README.md                          # Este documento unificado maestro
```

---

### 3. Puesta en Marcha e Instalación

#### Opción A: Despliegue con Docker Compose (Multi-Contenedor)
```bash
# 1. Clonar el repositorio y copiar variables de entorno
git clone https://github.com/Fesc-Sepulveda-Sebastian/Nexora.git
cd Nexora
cp .env.example .env

# 2. Levantar los contenedores (PostgreSQL, MongoDB, MinIO, Backend, Frontend)
docker compose up -d --build

# 3. Acceder a los servicios:
# - Frontend PWA: http://localhost:3000
# - Backend OpenAPI (Swagger): http://localhost:8080/docs
# - MinIO Console: http://localhost:9006
```

#### Opción B: Ejecución Local en Desarrollo (Zero-Config)
```bash
# 1. Backend FastAPI:
cd backend
pip install -r requirements.txt
python -m app.seed_data   # Inicializa SQLite local y carga datos demo
python -m uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload

# 2. Frontend React + Vite:
cd ../frontend
npm install
npm run dev
# Abrir en el navegador: http://localhost:5173
```

---

### 4. Prototipo Académico de Consola (Guías 01 a 11)

El aplicativo incluye un punto de entrada de consola interactivo y modular que articula todas las funcionalidades académicas:
```powershell
python backend/programa_NEXORA.py
```
*O ejecutando directamente el controlador de interfaz:*
```powershell
python backend/app/guias_cli.py
```

#### Menú de Opciones Disponibles:
- **`1`**: Mostrar catálogo completo de campañas y analítica financiera (máximo, mínimo, promedio).
- **`2`**: Registrar nueva campaña con validaciones de presupuesto (>= $100 USD) y seguidores (>= 5000).
- **`3`**: Ordenar campañas por presupuesto (ascendente o descendente) usando funciones funcionales.
- **`4`**: Búsqueda secuencial de campaña por código unívoco y filtrado por nicho.
- **`5`**: Captura y análisis de Matriz 3x3 de rendimiento (3 campañas x 3 jornadas).
- **`6`**: Simulación de clasificación de creadores, Engagement Rate y cotización con descuento por volumen.
- **`7`**: Motor de Matchmaking con filtro de seguridad y omisión de perfiles sancionados.
- **`8`**: **Exportar catálogo completo a archivo Excel (.xlsx)** con encabezados y formato automático.
- **`9`**: **Importación masiva desde archivo Excel (.xlsx)** con reconstrucción activa de entidades.
- **`10`**: **Persistencia física en archivo plano permanente (.json)** con control de excepciones `FileNotFoundError`.
- **`11`**: **Demostración de Programación Orientada a Objetos (POO):** Fusión de campañas con operador `+`, validaciones en setters y polimorfismo corporativo `CampanaPremium`.
- **`0`**: Salir de forma segura del sistema.

---

### 5. Auditoría Técnica de los 23 Temas Obligatorios (Sección en Español)

| # | Tema | Archivo | Líneas | Función, clase o método | Explicación detallada de lo que hace en el sistema |
|---|---|---|---|---|---|
| **1** | **Variables y tipos de datos** | `backend/app/domain/nexora_rules.py` | L52-93 | `clasificar_creador_y_tarifa` | Define y manipula variables con tipado estricto: enteros (`seguidores: int`), flotantes (`tarifa_usd: float`), booleanos (`elegible_nexora_premium: bool`), cadenas (`nivel: str`) y diccionarios estructurados para clasificar creadores en Nano, Micro, Medio o Macro y retornar su cotización base. |
| **2** | **Operadores aritméticos, lógicos y de comparación** | `backend/app/domain/nexora_rules.py` | L112-131 | `evaluar_viabilidad_financiera` | Aplica operadores aritméticos (`*`, `-`), de comparación (`>=`) y lógicos relacionales para calcular el costo total de la pauta (`tarifa * publicaciones`, L125) y contrastarlo contra el presupuesto de la marca (`diferencia = presupuesto - costo_total; aprobado = diferencia >= 0`, L126-130). |
| **3** | **Entrada, salida y conversión de datos** | `backend/app/guias_cli.py` | L113-128 | `registrar_campana` | Solicita datos interactivos mediante `input_fn()`, muestra información formateada con `print()` y ejecuta conversiones explícitas de tipos de datos: `float(input_fn("Presupuesto: "))` (L121) e `int(input_fn("Seguidores mínimos: "))` (L122) para procesar los registros de campaña. |
| **4** | **Estructuras condicionales** | `backend/app/domain/nexora_rules.py` | L134-166 | `validar_contratacion` | Evalúa la autorización de contratos comerciales mediante 3 niveles de bifurcaciones condicionales anidadas `if/else`: primero valida si la marca está verificada (L144), luego descarta si tiene deudas pendientes (L145), y finalmente verifica si el influencer está disponible (L146), asignando 15 días de plazo. |
| **5** | **Ciclos `while`, `for` y ciclos anidados** | `backend/app/domain/nexora_rules.py` y `backend/app/guias_cli.py` | L318-363 (rules), L162-288 (cli) | `emparejar_campanas_y_creadores` e `iniciar_programa` | Ejecuta un doble ciclo anidado (`for campana in campanas:` en L331 anidado con `for creador in creadores:` en L339) para cruzar todas las campañas activas contra todos los creadores disponibles; y mantiene el menú interactivo activo en consola mediante un ciclo sostenido `while True` (L172). |
| **6** | **Instrucciones `break` y `continue`** | `backend/app/domain/nexora_rules.py` | L298-315 (continue), L468-479 (break) | `filtrar_creadores_sin_infracciones` y `buscar_campana_por_codigo` | Utiliza `continue` (L312) para omitir y saltar creadores sancionados que registren infracciones activas (`creador['infracciones'] == True`) emitiendo una alerta de seguridad; y emplea `break` (L478) para interrumpir inmediatamente el recorrido de búsqueda secuencial en cuanto encuentra el código de campaña. |
| **7** | **Cadenas de caracteres** | `backend/app/domain/nexora_rules.py` | L370-377, L380-400 | `normalizar_estado_campana` y `crear_campana_dict` | Sanea, formatea e interpola cadenas de texto usando métodos nativos como `.strip()` (L374, L388), `.upper()` (L388), `.capitalize()` (L374), validación de pertenencia en tupla inmutable y formateo de cadenas con f-strings para generación de fichas técnicas. |
| **8** | **Listas, tuplas y diccionarios** | `backend/app/domain/nexora_rules.py` | L12-46, L380-400 | Constantes inmutables de catálogo y `crear_campana_dict` | Emplea tuplas inmutables (`MODULOS` L12, `PLATAFORMAS` L20, `ESTADOS_VALIDOS` L28) para garantizar la integridad de valores fijos del sistema; listas dinámicas para gestionar colecciones de campañas (`agregar_campana`, L403-412); y diccionarios clave-valor para encapsular respuestas (L393-400). |
| **9** | **Vectores (Arreglos 1D)** | `backend/app/domain/nexora_rules.py` y `backend/app/guias_cli.py` | L223-263 (rules), L35-39 (cli) | `registrar_creador` y `_REGISTRO_CREADORES_VECTOR` | Administra un vector unidimensional posicional indexado de 8 elementos: `[codigo, nombre, nicho, ciudad, seguidores, engagement, tarifa, disponible]` (L250-259 en `nexora_rules.py` y L35-39 en `guias_cli.py`), validando tipos y preservando la inmutabilidad de la estructura. |
| **10** | **Ordenamiento y búsqueda de información** | `backend/app/domain/nexora_rules.py` | L206-221 (búsqueda), L453-466 (ordenamiento) | `buscar_indice_por_codigo` y `ordenar_campanas` | Ejecuta búsqueda lineal secuencial insensible a mayúsculas retornando la posición numérica del creador en el vector (`idx` en L218, o `-1` si no existe); y realiza ordenamiento funcional bidireccional sobre campañas utilizando `sorted(..., reverse=not ascendente)` (L461-465). |
| **11** | **Matrices (Arreglos 2D)** | `backend/app/domain/nexora_rules.py` | L525-567 | `analizar_matriz_rendimiento` | Procesa una matriz bidimensional de 3 filas x 3 columnas (3 campañas x 3 jornadas: Lunes, Miércoles y Viernes), calculando matemáticamente la suma acumulada por filas (L549-552), la suma por columnas de cada jornada (L553-556), el total general (L557) y el promedio ponderado por celda (L558). |
| **12** | **Funciones y procedimientos** | `backend/app/domain/nexora_rules.py` vs `backend/app/guias_cli.py` | L573-577 (rules) vs L85-94 (cli) | `calcular_comision_nexora` vs `mostrar_ficha_campana` | Implementa funciones puras de cálculo matemático que reciben parámetros y devuelven valores numéricos calculados (`return round(float(presupuesto) * float(tasa), 2)`, L577), diferenciadas estrictamente de procedimientos de consola que ejecutan efectos visuales de impresión con `print()` sin retornar ningún valor (`return None`, L85-94). |
| **13** | **Parámetros y valores de retorno** | `backend/app/domain/nexora_rules.py` | L580-584, L587-596 | `calcular_costo_total_campana` y `calcular_engagement_rate` | Diseña firmas de subalgoritmos con definición formal de argumentos obligatorios y argumentos opcionales con valores por defecto (`tasa: float = 0.10`), validando entradas numéricas (división por cero `seguidores <= 0`, L592) y devolviendo resultados calculados con `return`. |
| **14** | **Funciones `lambda`** | `backend/app/domain/nexora_rules.py` | L461-465 (específicamente L463) | `ordenar_campanas` | Aplica una función anónima in-line mediante la instrucción `lambda` como clave extractora de ordenación: `key=lambda campana: float(campana.get("presupuesto", 0.0))` (L463), permitiendo ordenar catálogos de campañas dinámicamente según su monto asignado. |
| **15** | **Variables locales y globales** | `backend/app/domain/nexora_rules.py` | L12-46 (globales), L281-291 (locales) | Constantes globales de módulo vs `calcular_valor_colaboracion` | Emplea variables globales inmutables a nivel de módulo (`ESTADOS_VALIDOS` L28, `CAMPANAS_MATRIZ_DEFAULT` L35); y variables locales (`subtotal` L281, `tasa_descuento` L282, `descuento` L283, `total` L284) cuyo ciclo de vida y ámbito de memoria queda estrictamente confinado dentro de la función ejecutora. |
| **16** | **Lectura y escritura de archivos planos** | `backend/app/domain/persistencia.py` | L21-39 (escritura), L43-83 (lectura) | `guardar_campanas_archivo` y `cargar_campanas_archivo` | Almacena datos en disco usando `with open(ruta_obj, mode="w", encoding="utf-8")` (L37); y recupera datos usando `with open(ruta_obj, mode="r", encoding="utf-8")` (L56) con captura controlada de excepciones `try / except FileNotFoundError` (L60-62) retornando `[]` si el archivo aún no existe. |
| **17** | **Lectura y escritura de Excel (`openpyxl`)** | `backend/app/domain/excel_manager.py` | L37-88 (exportar), L97-155 (importar) | `exportar_campanas_excel` e `importar_campanas_excel` | Automatiza hojas de cálculo mediante `openpyxl`: genera libros `.xlsx` con `openpyxl.Workbook()` (L51) insertando encabezados y filas de datos con `ws.append(fila)` (L78); e importa datos masivos con `openpyxl.load_workbook(ruta_obj, data_only=True)` (L111) instanciando objetos `Campana` y `CampanaPremium`. |
| **18** | **Clases y objetos** | `backend/app/domain/models.py` | L15-237, L240-303 | `class Campana` y `class CampanaPremium` | Modela las entidades centrales del negocio como clases POO completas con constructor `__init__(self, ...)` (L21-41), atributos protegidos y métodos operativos, permitiendo instanciar objetos reales que conviven e interactúan dentro del flujo principal de la aplicación. |
| **19** | **Atributos y métodos de instancia** | `backend/app/domain/models.py` | L21-41 (atributos), L151-176 (métodos) | `Campana.__init__`, `calcular_comision`, `to_dict` | Inicializa atributos protegidos de estado (`_codigo`, `_titulo`, `_nicho`, `_presupuesto`, `_min_seguidores`, `_estado`, L29-34); y provee métodos de instancia operativos: `calcular_comision` (L151-155), `calcular_costo_total` (L157-161) y `to_dict` (L163-176). |
| **20** | **Getters y setters (`@property`)** | `backend/app/domain/models.py` | L86-107 (presupuesto), L129-149 (estado) | `@property def presupuesto`, `@presupuesto.setter`, etc. | Establece encapsulamiento estricto: el getter `@property def presupuesto` (L86-88) y su setter `@presupuesto.setter` (L91-107) validan que el monto sea `>= $100.0 USD` lanzando `ValueError` (L101-105); y el setter de estado (L134-149) restringe asignaciones a la tupla `ESTADOS_VALIDOS` (L140-144). |
| **21** | **Herencia** | `backend/app/domain/models.py` | L240-303 | `class CampanaPremium(Campana):` | Implementa herencia directa entre Clase Base (`Campana`) y Clase Derivada (`CampanaPremium`, L240), donde la subclase reutiliza los atributos y validaciones de la clase padre mediante `super().__init__(...)` (L258-265) e incorpora atributos exclusivos como `self.soporte_dedicado` (L266). |
| **22** | **Sobrescritura de métodos** | `backend/app/domain/models.py` | L269-274 | `CampanaPremium.calcular_comision` | Demuestra polimorfismo por sobrescritura de método: mientras la clase base `Campana.calcular_comision` (L151-155) cobra la comisión estándar del 10% (`self._presupuesto * 0.10`), la clase derivada `CampanaPremium.calcular_comision` (L269-274) redefine este método cobrando una tasa corporativa reducida del **5%** (`round(self._presupuesto * 0.05, 2)`). |
| **23** | **Sobrescritura de operadores** | `backend/app/domain/models.py` | L193-198 (__str__), L207-214 (__eq__), L216-237 (__add__) | `Campana.__str__`, `Campana.__eq__`, `Campana.__add__` | Sobrescribe métodos mágicos dunder: `__str__` (L193-198) para impresión legible en consola; `__eq__` (L207-214) para igualdad lógica por código identificador único; y `__add__` (L216-237) para fusionar dos campañas sumando sus presupuestos (`nuevo_presupuesto = round(self.presupuesto + otro.presupuesto, 2)`, L227) con el operador `+`. |

---

### 6. Reglas de Negocio Implementadas (RN-01 a RN-06)

| Regla | Descripción de Negocio | Implementación Técnica |
|---|---|---|
| **RN-01** | **Publicación Estricta de Campaña** | Solo pasa de `Borrador` a `Publicada` si cuenta con título, objetivo (min 10 carac.), nicho, fechas válidas (`end > start`), entregables y presupuesto >= $100 USD. |
| **RN-02** | **Confirmación de Postulación** | Postulación confirmada exclusivamente contra el servidor con `Idempotency-Key`. Borradores locales no reservan cupo comercial. |
| **RN-03** | **Trazabilidad de Métricas ("Dato Conectado")** | Registro inmutable de fuente oficial, ventana temporal UTC, versión de esquema y fórmula explicada. Datos no oficiales se rotulan como `Declarado`. |
| **RN-04** | **Cálculo de ROI Estimado** | Se calcula únicamente si el costo declarado es > 0. Fórmula: `((beneficio - costo) / costo) * 100` con insignia obligatoria de `Estimación`. |
| **RN-05** | **Reputación Bilateral** | Calificaciones (1 a 5 estrellas + reseña moderable) solo habilitadas cuando la colaboración se encuentra en estado `Cerrada` (1 por cada parte). |
| **RN-06** | **Custodia de Fondos Condicionada** | Modelo de liberación Escrow condicionado: `contenido_aprobado == True and facturacion_lista == True` con webhook y contrato de integración. |

---

### 7. Interfaces de Usuario y Diseño Mobile-First (IU-01 a IU-06)

El diseño web frontend es completamente fluido desde `360px` hasta pantallas de escritorio de `1440px`, garantizando contraste WCAG 2.2 AA y touch targets mínimos de `44x44px`:

- **IU-01 (Acceso y Autenticación):** Login y registro por rol (`Marca` / `Creador`), consentimiento estricto de Habeas Data y botones demo con un clic.
- **IU-02 (Marketplace y Buscador):** Cuadrícula adaptativa, filtros en **Bottom Sheet** para teléfonos móviles y motor de recomendación explicable.
- **IU-03 (Perfil y Media Kit del Creador):** Tarjetas de métricas auditadas, snapshots de engagement y botón flotante de invitación directa.
- **IU-04 (Crear / Editar Campaña):** Wizard progresivo de 3 pasos (`1. Información`, `2. Condiciones`, `3. Criterios`) con guardado offline en IndexedDB.
- **IU-05 (Detalle de Campaña y Postulación):** Ficha técnica con compensación y entregables requeridos; congela la versión del Media Kit al postularse.
- **IU-06 (Espacio de Colaboración y Entregables):** Barra de hitos interactiva, chat en tiempo real con WebSockets, cargador de evidencias con SHA-256 y calculadora de ROI.

---

### 8. Persistencia Políglota y Modo Offline PWA

1. **PostgreSQL / SQLite:** Fuente de verdad relacional transaccional (usuarios, campañas, acuerdos, auditoría).
2. **MongoDB:** Instantáneas inmutables de métricas de redes sociales con fallback automático en local.
3. **MinIO / Storage S3:** Almacenamiento seguro de evidencias de entregables con validación de hash criptográfico SHA-256.
4. **IndexedDB Local (PWA):** Almacenamiento en navegador del Media Kit propio, hasta 50 campañas en caché, hasta 5 borradores locales y cola outbox para reintento automático al recuperar red.

---

### 9. Stack de Pruebas Automatizadas (Backend, Frontend y E2E)

El proyecto cuenta con un stack automatizado de 3 niveles que garantiza cero regresiones:

#### 9.1 Suite Completa del Backend (51 pruebas con Pytest)
```bash
cd backend
python -m pytest tests/ -v
```
- **Guía 11 (`test_guia_11.py`):** 15 tests para POO, herencia, encapsulamiento, operadores dunder, persistencia plana y Excel.
- **Guías 01 a 10 (`test_guides_01_10.py`):** 6 tests para catálogo de reglas puras.
- **Seguridad y Roles (`test_p0_security.py`):** 5 tests para RBAC, hashing Bcrypt y token expiration.
- **Integración API (`test_api_complete.py`):** 4 tests para flujos de disputas, mensajes y Stripe webhook.
- **Servicios Unitarios (`test_unit_services.py`):** 9 tests para Storage, Recommender, Metrics y JWT.

#### 9.2 Suite de Componentes Frontend (21 pruebas con Vitest)
```bash
cd frontend
npm run test:unit
```

#### 9.3 Pruebas End-to-End en Navegador Real (7 pruebas con Playwright)
```bash
cd frontend
npm run test:e2e
```

#### 9.4 Ejecución de Todo el Stack en Un Solo Comando
```powershell
powershell -ExecutionPolicy Bypass -File scripts/run-all-tests.ps1
```

---

### 10. Credenciales Demo Pre-cargadas

| Rol | Correo Electrónico | Contraseña | Perfil Demo |
|---|---|---|---|
| **Marca** | `marca@cucutagourmet.com` | `BrandPass123!` | Cúcuta Gourmet & Café (Gastronomía local) |
| **Creador** | `sofia@cucutafoodie.com` | `CreatorPass123!` | Sofía Castro (Nano-influencer, 8.6K followers, 6.8% ER) |
| **Administrador** | `admin@nexora.co` | `AdminPass123!` | Director de Calidad y Moderación NEXORA |

---
---

## 🇺🇸 PART II: COMPLETE TECHNICAL DOCUMENTATION IN ENGLISH

### 1. General Information and Academic Objectives
**NEXORA** is a transactional *Mobile-First / PWA* digital marketplace designed to connect **Brands / SMEs** directly, transparently, and securely with local **Content Creators** (prioritizing nano and micro influencers). The platform eliminates opaque intermediaries and market fragmentation across campaign quotation, negotiation, deliverable proof verification, and automated payouts.

#### Core Objectives:
- **Integrated Functional Design:** Demonstrate the practical and articulate implementation of all **23 mandatory programming concepts** (Fundamentals, Iterative Control and Data Structures, Subalgorithms, File Handling, and OOP) within a real-world, production-ready application.
- **Financial Transparency:** Enforce strict business parameterization including minimum campaign budgets ($100 USD), minimum follower thresholds (5,000 followers), and dynamic calculation of platform commissions and estimated Return on Investment (ROI).
- **Security & Provenance:** Provide cryptographic verification of deliverable evidence using SHA-256 hashes, conditional escrow agreements, and strict Role-Based Access Control (RBAC).
- **Operational Resilience:** Decoupled architecture featuring an asynchronous FastAPI backend, a reactive React + Vite frontend, offline resilience powered by IndexedDB, and bidirectional flat file and Excel (`openpyxl`) serialization.

---

### 2. Project Structure and Directory Tree

```text
Nexora/
├── backend/                           # Asynchronous RESTful API, business rules, and console prototype
│   ├── app/
│   │   ├── api/                       # FastAPI route handlers and controllers (/api/v1)
│   │   │   ├── v1/
│   │   │   │   ├── applications.py    # Creator campaign application workflow
│   │   │   │   ├── auth.py            # JWT authentication and privacy consent
│   │   │   │   ├── campaigns.py       # Campaign CRUD, lifecycle, and search filters
│   │   │   │   ├── collaborations.py  # Agreements, milestones, deliverable proof, and ROI
│   │   │   │   ├── disputes.py        # Dispute resolution and mediation workflow
│   │   │   │   ├── messages.py        # Direct messaging and notification engine
│   │   │   │   ├── ratings.py         # Bilateral rating system (1 to 5 stars)
│   │   │   │   ├── recommendations.py # Explainable recommendation algorithm
│   │   │   │   ├── storage.py         # File storage and SHA-256 cryptographic proof
│   │   │   │   └── users.py           # User profiles and Habeas Data requests
│   │   │   └── deps.py                # Dependency injection and RBAC security guards
│   │   ├── core/                      # Core security, password hashing, and middleware
│   │   │   ├── audit_middleware.py    # Immutable commercial audit log (RNF-11)
│   │   │   ├── security.py            # Bcrypt hashing (72B limit) and JWT access tokens
│   │   │   └── websocket_manager.py   # WebSockets for real-time contextual chat
│   │   ├── domain/                    # Pure, immutable business logic (Guides 01 to 11)
│   │   │   ├── __init__.py            # Domain exports (OOP, persistence, and Excel)
│   │   │   ├── excel_manager.py       # Excel import and export engine with openpyxl
│   │   │   ├── models.py              # OOP: Campana, CampanaPremium, @property, and dunders
│   │   │   ├── nexora_rules.py        # 25+ pure business functions (Guides 01 to 10)
│   │   │   └── persistencia.py        # Flat file persistence with with-open and error handling
│   │   ├── models/                    # SQLModel relational database models
│   │   ├── schemas/                   # Pydantic data schemas and validation contracts
│   │   ├── services/                  # Infrastructure services (S3, metrics, recommender)
│   │   ├── guias_cli.py               # Interactive console user interface (Guides 01 to 11)
│   │   ├── main.py                    # FastAPI application initialization, CORS, and routers
│   │   └── seed_data.py               # Realistic demo seed data generator
│   ├── data_ejemplo/                  # Sample datasets required by Guide 11
│   │   ├── auditoria_nexora_ejemplo.txt   # Flat audit log file
│   │   ├── campanas_nexora_ejemplo.json   # Serialized campaign catalog
│   │   └── catalogo_campanas_ejemplo.xlsx # Excel workbook generated via openpyxl
│   ├── tests/                         # Automated backend test suite (51 tests)
│   │   ├── test_api_complete.py       # REST API integration tests
│   │   ├── test_guia_11.py            # 15 unit tests covering OOP, Excel, and Files
│   │   ├── test_guides_01_10.py       # Academic test suite for Guides 01 to 10
│   │   ├── test_p0_security.py        # Security, RBAC, and password hashing tests
│   │   └── test_unit_services.py      # Unit tests for core domain services
│   ├── programa_NEXORA.py             # Unified academic console prototype entry point
│   ├── pytest.ini                     # Pytest configuration and markers
│   └── requirements.txt               # Backend dependencies (including openpyxl)
├── frontend/                          # React 18 client web application + Offline PWA
│   ├── public/                        # Static assets, manifest, and service-worker.js
│   ├── src/
│   │   ├── components/                # Modular UI components (WCAG 2.2 AA compliant)
│   │   │   ├── campaign-wizard/       # 3-step offline/online campaign creation wizard
│   │   │   ├── collaboration/         # Milestones, SHA-256 evidence upload, and ROI
│   │   │   ├── common/                # Navbar, BottomNav, OfflineBanner, KPICard
│   │   │   ├── marketplace/           # Campaign cards, creator cards, mobile bottom sheet
│   │   │   └── mediakit/              # Metric cards, platform snapshots, official badges
│   │   ├── context/                   # Global React state providers
│   │   │   ├── AuthContext.tsx        # Persistent JWT session and demo quick-start logins
│   │   │   └── OfflineSyncContext.tsx # Network connectivity listener and outbox queue
│   │   ├── db/
│   │   │   └── indexdb.ts             # Client-side IndexedDB database (5 local drafts)
│   │   ├── services/
│   │   │   ├── api.ts                 # HTTP client with interceptors and WebSockets
│   │   │   └── syncManager.ts         # Automated mutation synchronization engine
│   │   ├── types/
│   │   │   └── index.ts               # Shared TypeScript domain interfaces
│   │   ├── views/                     # Core user interface views (IU)
│   │   │   ├── IU01_Auth.tsx          # Authentication, registration, and Habeas Data
│   │   │   ├── IU02_Marketplace.tsx   # Filterable campaign and creator marketplace
│   │   │   ├── IU03_MediaKit.tsx      # Creator media kit with verified metrics
│   │   │   ├── IU04_CampaignWizard.tsx# Progressive campaign creation wizard
│   │   │   ├── IU05_CampaignDetail.tsx# Campaign details and proposal application form
│   │   │   └── IU06_Collaboration.tsx # Workspace, deliverable chat, and ratings
│   │   ├── App.tsx                    # Main client router
│   │   └── main.tsx                   # React root mount entry point
│   ├── tests/                         # Component and unit tests (Vitest)
│   ├── e2e/                           # End-to-End browser tests (Playwright)
│   ├── package.json                   # Node.js dependencies and test scripts
│   ├── vite.config.ts                 # Vite bundler, proxy, and build settings
│   └── vitest.config.ts               # Vitest jsdom test runner configuration
├── scripts/
│   └── run-all-tests.ps1              # Unified PowerShell script to run all test suites
├── DOCUMENTACION_TECNICA.md           # Duplicate academic submission file
└── README.md                          # Master unified documentation file
```

---

### 3. Installation and Setup Instructions

#### Option A: Docker Compose Deployment (Recommended)
```bash
# 1. Clone the repository and copy the environment template
git clone https://github.com/Fesc-Sepulveda-Sebastian/Nexora.git
cd Nexora
cp .env.example .env

# 2. Build and run containers (PostgreSQL, MongoDB, MinIO, Backend, Frontend)
docker compose up -d --build

# 3. Access web services:
# - Frontend Web App: http://localhost:3000
# - Backend OpenAPI (Swagger): http://localhost:8080/docs
# - MinIO Storage Console: http://localhost:9006
```

#### Option B: Local Zero-Config Development Setup
```bash
# 1. FastAPI Backend:
cd backend
pip install -r requirements.txt
python -m app.seed_data   # Initializes local SQLite database and demo accounts
python -m uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload

# 2. React + Vite Frontend:
cd ../frontend
npm install
npm run dev
# Open in browser: http://localhost:5173
```

---

### 4. Academic Console Prototype (Guides 01 to 11)

The platform provides a modular interactive console entry point articulating all academic requirements:
```powershell
python backend/programa_NEXORA.py
```
*Or alternatively:*
```powershell
python backend/app/guias_cli.py
```

#### Available Menu Options:
- **`1`**: Display complete campaign catalog and financial metrics (maximum, minimum, average budget).
- **`2`**: Register a new campaign with budget (>= $100 USD) and follower (>= 5000) validation.
- **`3`**: Sort campaigns by budget (ascending or descending) using functional sorting algorithms.
- **`4`**: Sequential linear search by unique campaign code and niche-based filtering.
- **`5`**: Capture and analyze a 3x3 Performance Matrix (3 campaigns across 3 shifts).
- **`6`**: Simulate creator classification, Engagement Rate, and volume-discounted quotations.
- **`7`**: Execute matchmaking engine with automated violation filtering.
- **`8`**: **Export complete catalog to Excel (.xlsx)** with auto-styled headers.
- **`9`**: **Bulk import campaigns from Excel (.xlsx)** with active domain entity reconstruction.
- **`10`**: **Persist catalog to permanent flat file (.json)** with `FileNotFoundError` resilience.
- **`11`**: **Object-Oriented Programming (OOP) Live Demonstration:** Campaign merging using operator `+`, setter validation, and `CampanaPremium` polymorphism.
- **`0`**: Safely exit the application.

---

### 5. Audit of the 23 Core Topics (English Specification Table)

Below is the verified cross-reference for all 23 mandatory topics, indicating the exact source file, line ranges, symbol identifiers, and detailed explanations of their operational behavior:

| # | Topic | File | Lines | Function, class or method | Detailed explanation of what it does in the system |
|---|---|---|---|---|---|
| **1** | **Variables and data types** | `backend/app/domain/nexora_rules.py` | L52-93 | `clasificar_creador_y_tarifa` | Declares and handles strongly typed variables: integers (`seguidores: int`), floating-point values (`tarifa_usd: float`), booleans (`elegible_nexora_premium: bool`), strings (`nivel: str`), and structured dictionaries to classify creators into Nano, Micro, Mid-tier, or Macro tiers. |
| **2** | **Arithmetic, logical, and comparison operators** | `backend/app/domain/nexora_rules.py` | L112-131 | `evaluar_viabilidad_financiera` | Applies arithmetic (`*`, `-`), comparison (`>=`), and relational operators to compute total delivery costs (`rate * posts`, L125) and contrast them against the brand budget (`difference = budget - total_cost; approved = difference >= 0`, L126-130). |
| **3** | **Data input, output, and type casting** | `backend/app/guias_cli.py` | L113-128 | `registrar_campana` | Gathers interactive keyboard inputs via `input_fn()`, renders formatted output with `print()`, and performs explicit type conversions: `float(input_fn("Budget: "))` (L121) and `int(input_fn("Followers: "))` (L122) to process campaign registrations. |
| **4** | **Conditional control structures** | `backend/app/domain/nexora_rules.py` | L134-166 | `validar_contratacion` | Evaluates commercial contract authorizations using 3-tier nested conditional bifurcations `if/else`: first checks verified brand status (L144), then verifies clean debt history (L145), and finally confirms creator availability (L146), setting a 15-day timeline. |
| **5** | **`while`, `for`, and nested loops** | `backend/app/domain/nexora_rules.py` and `backend/app/guias_cli.py` | L318-363 (rules), L162-288 (cli) | `emparejar_campanas_y_creadores` and `iniciar_programa` | Runs a nested double loop (`for campana in campanas:` at L331 containing `for creador in creadores:` at L339) to cross-match active campaigns against available creators; and sustains interactive console execution via a continuous `while True` loop (L172). |
| **6** | **`break` and `continue` control flow** | `backend/app/domain/nexora_rules.py` | L298-315 (continue), L468-479 (break) | `filtrar_creadores_sin_infracciones` and `buscar_campana_por_codigo` | Employs `continue` (L312) to skip non-compliant creators with active policy violations (`creador['infracciones'] == True`), raising security alerts; and uses `break` (L478) to immediately stop sequential search iterations upon finding a campaign code match. |
| **7** | **Character strings and formatting** | `backend/app/domain/nexora_rules.py` | L370-377, L380-400 | `normalizar_estado_campana` and `crear_campana_dict` | Sanitizes, formats, and transforms text strings using native methods: `.strip()` (L374, L388), `.upper()` (L388), `.capitalize()` (L374), tuple membership validation, and safe f-string interpolation for summary display. |
| **8** | **Lists, tuples, and dictionaries** | `backend/app/domain/nexora_rules.py` | L12-46, L380-400 | Module catalogs and `crear_campana_dict` | Employs immutable tuples (`MODULOS` L12, `PLATAFORMAS` L20, `ESTADOS_VALIDOS` L28) to guarantee constant integrity; mutable lists for dynamic campaign collections (`agregar_campana`, L403-412); and structured key-value dictionaries for API payload serialization (L393-400). |
| **9** | **Vectors (1D Arrays)** | `backend/app/domain/nexora_rules.py` and `backend/app/guias_cli.py` | L223-263 (rules), L35-39 (cli) | `registrar_creador` and `_REGISTRO_CREADORES_VECTOR` | Maintains an 8-dimensional positionally indexed linear vector: `[codigo, nombre, nicho, ciudad, seguidores, engagement, tarifa, disponible]` (L250-259 in `nexora_rules.py` and L35-39 in `guias_cli.py`), validating positional data types and preserving sequence immutability. |
| **10** | **Information sorting and search** | `backend/app/domain/nexora_rules.py` | L206-221 (search), L453-466 (sorting) | `buscar_indice_por_codigo` and `ordenar_campanas` | Executes case-insensitive linear searching returning vector index positions (`idx` at L218, or `-1` if absent); and performs bidirectional sorting over campaign datasets using Python's `sorted(..., reverse=not ascendente)` (L461-465). |
| **11** | **Matrices (2D Arrays)** | `backend/app/domain/nexora_rules.py` | L525-567 | `analizar_matriz_rendimiento` | Evaluates a 3x3 two-dimensional matrix (3 campaigns across 3 shifts: Monday, Wednesday, Friday), computing row-wise sums (L549-552), column-wise daily sums (L553-556), cumulative gross revenue (L557), and weighted average cell yield (L558). |
| **12** | **Functions and procedures** | `backend/app/domain/nexora_rules.py` vs `backend/app/guias_cli.py` | L573-577 (rules) vs L85-94 (cli) | `calcular_comision_nexora` vs `mostrar_ficha_campana` | Contrasts pure computational functions taking parameters and returning numeric values (`return round(float(presupuesto) * float(tasa), 2)`, L577) against console interface procedures executing display I/O side effects via `print()` without returning data (`return None`, L85-94). |
| **13** | **Parameters and return values** | `backend/app/domain/nexora_rules.py` | L580-584, L587-596 | `calcular_costo_total_campana` and `calcular_engagement_rate` | Declares formal subalgorithm signatures with type hints for required and default arguments (`tasa: float = 0.10`), validating input values (division-by-zero guard `seguidores <= 0`, L592) and returning formatted numeric calculations with `return`. |
| **14** | **`lambda` anonymous functions** | `backend/app/domain/nexora_rules.py` | L461-465 (specifically L463) | `ordenar_campanas` | Uses an in-line anonymous lambda expression as a sorting extractor key: `key=lambda campana: float(campana.get("presupuesto", 0.0))` (L463), sorting campaign entities dynamically by budget without mutating sequences. |
| **15** | **Local and global variables** | `backend/app/domain/nexora_rules.py` | L12-46 (globals), L281-291 (locals) | Global catalogs vs `calcular_valor_colaboracion` | Employs immutable module-level global variables (`ESTADOS_VALIDOS` L28, `CAMPANAS_MATRIZ_DEFAULT` L35); and local variables (`subtotal` L281, `tasa_descuento` L282, `descuento` L283, `total` L284) whose lifecycles remain strictly confined to their executing function scope. |
| **16** | **Flat file reading and writing** | `backend/app/domain/persistencia.py` | L21-39 (write), L43-83 (read) | `guardar_campanas_archivo` and `cargar_campanas_archivo` | Persists data on disk using `with open(ruta_obj, mode="w", encoding="utf-8")` (L37); and loads data records using `with open(ruta_obj, mode="r", encoding="utf-8")` (L56) with controlled exceptions `try / except FileNotFoundError` (L60-62) returning `[]` safely if absent. |
| **17** | **Excel reading and writing (`openpyxl`)** | `backend/app/domain/excel_manager.py` | L37-88 (export), L97-155 (import) | `exportar_campanas_excel` and `importar_campanas_excel` | Automates spreadsheets via `openpyxl`: exports styled `.xlsx` workbooks appending descriptive headers and rows via `ws.append(fila)` (L78); and bulk-imports records via `openpyxl.load_workbook(ruta_obj, data_only=True)` (L111) instantiating active `Campana` and `CampanaPremium` objects. |
| **18** | **Classes and objects** | `backend/app/domain/models.py` | L15-237, L240-303 | `class Campana` and `class CampanaPremium` | Models core business entities as full Object-Oriented classes featuring `__init__(self, ...)` constructors (L21-41), protected member attributes, and operational methods, instantiating live objects within interactive workflows. |
| **19** | **Attributes and instance methods** | `backend/app/domain/models.py` | L21-41 (attributes), L151-176 (methods) | `Campana.__init__`, `calcular_comision`, and `to_dict` | Defines protected instance state variables (`_codigo`, `_titulo`, `_nicho`, `_presupuesto`, `_min_seguidores`, `_estado`, L29-34) and behavioral instance methods calculating operational fees (L151-161) and serialization dictionaries (L163-176). |
| **20** | **Getters and setters (`@property`)** | `backend/app/domain/models.py` | L86-107 (presupuesto), L129-149 (estado) | `@property def presupuesto`, `@presupuesto.setter`, etc. | Implements rigorous encapsulation protecting private attributes: the getter `@property def presupuesto` (L86-88) and setter `@presupuesto.setter` (L91-107) enforce numeric values `>= $100.0 USD` raising `ValueError` (L101-105); while the `estado` setter (L134-149) strictly enforces `ESTADOS_VALIDOS` membership (L140-144). |
| **21** | **Inheritance** | `backend/app/domain/models.py` | L240-303 | `class CampanaPremium(Campana):` | Demonstrates hierarchical OOP inheritance between Base Class (`Campana`) and Derived Subclass (`CampanaPremium`, L240), reusing base attributes via `super().__init__(...)` (L258-265) and adding exclusive VIP attributes like `self.soporte_dedicado` (L266). |
| **22** | **Method overriding (Polymorphism)** | `backend/app/domain/models.py` | L269-274 | `CampanaPremium.calcular_comision` | Demonstrates polymorphism through method overriding: while the base `Campana.calcular_comision` (L151-155) charges a standard 10% platform fee (`self._presupuesto * 0.10`), `CampanaPremium.calcular_comision` (L269-274) overrides this behavior by charging a corporate **5%** rate (`round(self._presupuesto * 0.05, 2)`). |
| **23** | **Operator overloading (Dunder methods)** | `backend/app/domain/models.py` | L193-198 (__str__), L207-214 (__eq__), L216-237 (__add__) | `Campana.__str__`, `Campana.__eq__`, and `Campana.__add__` | Overloads special magic dunder methods: `__str__` (L193-198) for readable console output, `__eq__` (L207-214) for logical identity comparison by unique code, and `__add__` (L216-237) to merge two campaigns consolidating budgets (`nuevo_presupuesto = round(self.presupuesto + otro.presupuesto, 2)`, L227) via operator `+`. |

---

### 6. Implemented Business Rules (RN-01 to RN-06)

| Rule | Business Description | Technical Implementation |
|---|---|---|
| **RN-01** | **Strict Campaign Publishing** | Can only transition from `Borrador` to `Publicada` if it possesses a title, an objective (min 10 chars), niche, valid dates (`end > start`), deliverables, and budget >= $100 USD. |
| **RN-02** | **Application Confirmation** | Creator applications are confirmed solely against the server using an `Idempotency-Key`. Offline local drafts do not reserve market capacity. |
| **RN-03** | **Metrics Provenance ("Connected Data")** | Immutable recording of official API source, UTC time window, schema version, and explicit calculation formula. Unofficial figures are labeled `Declarado`. |
| **RN-04** | **Estimated ROI Calculation** | Only computed if the declared cost is > 0. Formula: `((benefit - cost) / cost) * 100` bearing a mandatory `Estimación` disclaimer badge. |
| **RN-05** | **Bilateral Reputation System** | Reviews and star ratings (1 to 5 stars + moderated review text) are only unlocked once the collaboration reaches the `Cerrada` status (1 per party). |
| **RN-06** | **Conditional Escrow Release** | Conditional Escrow release policy: `contenido_aprobado == True and facturacion_lista == True` accompanied by Stripe integration contracts. |

---

### 7. User Interfaces and Mobile-First Design (IU-01 to IU-06)

The web frontend adapts seamlessly from mobile viewports of `360px` up to desktop monitors of `1440px`, ensuring WCAG 2.2 AA contrast ratios and touch targets >= `44x44px`:

- **IU-01 (Access and Authentication):** Login and registration by role (`Marca` / `Creador`), strict Habeas Data consent, and one-click demo credentials.
- **IU-02 (Marketplace and Discovery):** Adaptive grid, slide-up **Bottom Sheet** filters for smartphones, and an explainable recommendation engine.
- **IU-03 (Creator Profile & Media Kit):** Audited KPI metric cards, platform engagement snapshots, and a fixed mobile invitation button.
- **IU-04 (Create / Edit Campaign):** Progressive 3-step wizard (`1. Information`, `2. Conditions`, `3. Criteria`) with local IndexedDB draft auto-saving.
- **IU-05 (Campaign Detail & Application):** Complete deliverable specifications, budget breakdown, and immutable Media Kit freezing upon application submission.
- **IU-06 (Collaboration Workspace & Proofs):** Milestone progress bar, real-time contextual chat via WebSockets, SHA-256 deliverable upload, and ROI calculator.

---

### 8. Polyglot Persistence and PWA Offline Architecture

1. **PostgreSQL / SQLite:** Relational transactional source of truth (users, campaigns, agreements, commercial audit logs).
2. **MongoDB:** Immutable time-series snapshots of social media metrics with automatic local fallbacks.
3. **MinIO / Storage S3:** Secure asset storage for deliverables and evidence with cryptographic SHA-256 hash checks.
4. **Local IndexedDB (PWA):** Browser storage caching user Media Kit, up to 50 recent campaigns, up to 5 local drafts, and an outbox queue for automated replay upon network reconnection.

---

### 9. Complete Automated Testing Stack (Backend, Frontend, and E2E)

The project includes an automated 3-tier testing stack guaranteeing zero regressions:

#### 9.1 Backend Complete Test Suite (51 tests with Pytest)
```bash
cd backend
python -m pytest tests/ -v
```
- **Guide 11 (`test_guia_11.py`):** 15 tests covering OOP, inheritance, encapsulation, dunder operators, flat files, and Excel.
- **Guides 01 to 10 (`test_guides_01_10.py`):** 6 tests validating pure business domain rules.
- **Security & Roles (`test_p0_security.py`):** 5 tests for RBAC, Bcrypt hashing, and token expiration.
- **API Integration (`test_api_complete.py`):** 4 tests for disputes, messaging, and Stripe webhooks.
- **Unit Services (`test_unit_services.py`):** 9 tests for Storage HMAC, Recommender, Metrics, and JWT.

#### 9.2 Frontend Component & Unit Suite (21 tests with Vitest)
```bash
cd frontend
npm run test:unit
```

#### 9.3 End-to-End Browser Tests (7 tests with Playwright)
```bash
cd frontend
npm run test:e2e
```

#### 9.4 Unified Test Suite Script
```powershell
powershell -ExecutionPolicy Bypass -File scripts/run-all-tests.ps1
```

---

### 10. Preloaded Demo Credentials

| Role | Email Address | Password | Demo Profile |
|---|---|---|---|
| **Brand** | `marca@cucutagourmet.com` | `BrandPass123!` | Cúcuta Gourmet & Café (Local gastronomy) |
| **Creator** | `sofia@cucutafoodie.com` | `CreatorPass123!` | Sofía Castro (Nano-influencer, 8.6K followers, 6.8% ER) |
| **Administrator** | `admin@nexora.co` | `AdminPass123!` | NEXORA Quality and Moderation Director |
