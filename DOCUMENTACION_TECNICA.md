# DOCUMENTACIÓN TÉCNICA — SISTEMA NEXORA
**Guía de Aprendizaje N.º 11 — Diseño Funcional (Unidad 3)**  
**Institución:** Fundación de Estudios Superiores Comfanorte (FESC)  
**Estudiante:** Sebastian Sepulveda  
**Fecha:** Noviembre 2026  
**Repositorio Oficial:** [https://github.com/Fesc-Sepulveda-Sebastian/Nexora.git](https://github.com/Fesc-Sepulveda-Sebastian/Nexora.git)  

---

## 1. INFORMACIÓN GENERAL DEL PROYECTO

### Descripción General
**NEXORA** es un ecosistema digital y marketplace transaccional enfocado en la cotización, gestión y formalización de campañas publicitarias entre marcas patrocinadoras y creadores de contenido (influencers). El aplicativo resuelve la asimetría de información y el riesgo de incumplimiento mediante:
- Clasificación paramétrica de creadores por volumen de audiencia (Nano, Micro, Medio, Macro) y cálculo automatizado de Engagement Rate.
- Reglas financieras inmutables para costeo de pauta por días/diseño, tarifas mínimas en USD y liberación de fondos en custodia condicionada (Escrow).
- Algoritmo de emparejamiento (Matchmaking) con filtros de seguridad para descartar automáticamente perfiles que presenten infracciones vigentes.
- Persistencia física permanente mediante archivos planos (`.json` y `.txt`) y libros de cálculo Excel (`.xlsx`) mediante `openpyxl`.
- Arquitectura robusta basada en Programación Orientada a Objetos (POO) con encapsulamiento estricto, herencia jerárquica, polimorfismo por sobrescritura de métodos y sobrecarga de operadores dunder.

### Objetivo
Diseñar, refactorizar e integrar funcionalmente los **23 conceptos obligatorios** de programación de la asignatura (Fundamentos, Estructuras Repetitivas y de Datos, Subalgoritmos, Manejo de Archivos y POO) dentro de la base de código real de NEXORA, garantizando un código limpio, modular, retrocompatible y validado con 100% de pruebas automatizadas aprobadas.

### Tecnologías y Bibliotecas
- **Lenguajes:** Python 3.13 (Backend / Dominio / CLI) y TypeScript 5.5 (Frontend / PWA).
- **Backend Framework:** FastAPI 0.115.0 / Starlette / Uvicorn.
- **Automatización de Excel:** `openpyxl` 3.1.5.
- **Testing Backend:** `pytest` 9.1.1, `pytest-cov`, `anyio`.
- **Frontend Stack:** React 18, Vite 5.4, TailwindCSS 3.4.
- **Testing Frontend:** Vitest 2.1, React Testing Library, Playwright (Chromium E2E).
- **Persistencia y Modelado:** `json`, `pathlib`, `pydantic` v2, `SQLModel` / SQLite.

---

## 2. ESTRUCTURA DE ARCHIVOS Y CARPETAS (ÁRBOL DEL PROYECTO)

```text
Nexora/
├── backend/                           # Núcleo del servidor, dominio puro y prototipo académico
│   ├── app/
│   │   ├── api/                       # Controladores y endpoints REST de FastAPI
│   │   │   ├── v1/
│   │   │   │   ├── applications.py    # Postulaciones de creadores a campañas
│   │   │   │   ├── auth.py            # Autenticación, JWT y consentimiento de privacidad
│   │   │   │   ├── campaigns.py       # CRUD y filtros de campañas publicitarias
│   │   │   │   ├── collaborations.py  # Acuerdos, hitos, entrega de evidencias y ROI
│   │   │   │   ├── disputes.py        # Resolución de conflictos y mediación
│   │   │   │   ├── messages.py        # Mensajería interna y notificaciones
│   │   │   │   ├── ratings.py         # Calificación bilateral (1 a 5 estrellas)
│   │   │   │   ├── recommendations.py # Algoritmo de creadores recomendados
│   │   │   │   ├── storage.py         # Subida y verificación de evidencias por hash
│   │   │   │   └── users.py           # Gestión de perfiles y solicitudes ARCO
│   │   │   └── deps.py                # Inyección de dependencias y guards de rol
│   │   ├── core/                      # Seguridad, hashing de contraseñas y middleware
│   │   │   ├── audit_middleware.py    # Registro inmutable de eventos de auditoría
│   │   │   ├── security.py            # Hashing Bcrypt (límite 72B) y tokens JWT
│   │   │   └── websocket_manager.py   # WebSockets para mensajería en tiempo real
│   │   ├── domain/                    # Dominio puro e inmutable de negocio (Guías 01 a 11)
│   │   │   ├── __init__.py            # Re-exportación de entidades y managers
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
│   ├── tests/                         # Suite automatizada de pruebas del backend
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
│   │   ├── components/                # Componentes reutilizables de UI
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
├── DOCUMENTACION_TECNICA.md           # Especificación técnica bilingüe obligatoria
└── README.md                          # Documentación ejecutiva del repositorio
```

---

## 3. INSTRUCCIONES DE INSTALACIÓN Y EJECUCIÓN

### Requisitos de Entorno
- **Python:** Versión 3.11 o superior (probado en Python 3.13.0).
- **Node.js:** Versión 18 o superior (para ejecutar el frontend).

### 1. Instalación de Dependencias del Backend
```powershell
cd backend
pip install -r requirements.txt
```

### 2. Ejecución del Prototipo Académico Interactivo (Consola)
Para interactuar con el menú de las Guías 01 a 11 (incluyendo las nuevas opciones de POO, persistencia plana y exportación/importación Excel):
```powershell
python backend/programa_NEXORA.py
```
*O ejecutando directamente el módulo de consola:*
```powershell
python backend/app/guias_cli.py
```

### 3. Ejecución de las Pruebas Automatizadas
Para verificar exclusivamente las funcionalidades de la Guía 11:
```powershell
python -m pytest backend/tests/test_guia_11.py -v
```
Para ejecutar toda la suite completa del backend (51 pruebas aprobadas):
```powershell
python -m pytest backend/tests/ -v
```

---

## 4. AUDITORÍA DE LOS 23 TEMAS OBLIGATORIOS (SECCIÓN EN ESPAÑOL)

A continuación se detalla la ubicación exacta (archivo y rango de líneas de código), el identificador real del símbolo y la explicación precisa de su función operativa dentro de la lógica del sistema:

| # | Tema | Archivo | Líneas | Función, clase o método | Explicación detallada de lo que hace en el sistema |
|---|---|---|---|---|---|
| **1** | **Variables y tipos de datos** | `backend/app/domain/nexora_rules.py` | L52-93 | `clasificar_creador_y_tarifa` | Define y manipula variables con tipado estricto: enteros (`seguidores: int`), flotantes (`tarifa_usd: float`), booleanos (`elegible_nexora_premium: bool`), cadenas (`nivel: str`) y diccionarios estructurados para clasificar creadores en Nano, Micro, Medio o Macro y retornar su cotización base. |
| **2** | **Operadores aritméticos, lógicos y de comparación** | `backend/app/domain/nexora_rules.py` | L112-131 | `evaluar_viabilidad_financiera` | Aplica operadores aritméticos (`*`, `-`), de comparación (`>=`) y lógicos relacionales para calcular el costo total de la pauta (`tarifa * publicaciones`) y contrastarlo contra el presupuesto de la marca (`diferencia = presupuesto - costo_total; aprobado = diferencia >= 0`). |
| **3** | **Entrada, salida y conversión de datos** | `backend/app/guias_cli.py` | L114-129, L165-240 | `registrar_campana` e `iniciar_programa` | Solicita datos interactivos mediante `input()`, muestra información formateada con `print()` y ejecuta conversiones explícitas de tipo de datos como `float(input("Presupuesto: "))` e `int(input("Seguidores: "))` para procesar los registros de campaña. |
| **4** | **Estructuras condicionales** | `backend/app/domain/nexora_rules.py` | L134-166 | `validar_contratacion` | Evalúa la autorización de contratos comerciales mediante 3 niveles de bifurcaciones condicionales anidadas `if/else`: primero valida si la marca está verificada, luego descarta si tiene deudas pendientes, y finalmente verifica si el influencer está disponible, asignando 15 días de plazo. |
| **5** | **Ciclos `while`, `for` y ciclos anidados** | `backend/app/guias_cli.py` y `backend/app/domain/nexora_rules.py` | L173-288 (cli), L318-363 (rules) | `iniciar_programa` y `emparejar_campanas_y_creadores` | Mantiene el menú interactivo activo en consola mediante un ciclo sostenido `while True` hasta que el usuario digite '0'; y ejecuta un doble ciclo anidado (`for campana in campanas:` anidado con `for creador in creadores:`) para cruzar todas las campañas activas contra todos los creadores disponibles. |
| **6** | **Instrucciones `break` y `continue`** | `backend/app/domain/nexora_rules.py` | L468-479, L298-315 | `buscar_campana_por_codigo` y `filtrar_creadores_sin_infracciones` | Emplea `break` para interrumpir inmediatamente el recorrido de búsqueda secuencial en cuanto se encuentra el código de campaña; y utiliza `continue` para omitir y saltar creadores sancionados que registren infracciones activas (`creador['infracciones'] == True`), emitiendo una alerta de seguridad. |
| **7** | **Cadenas de caracteres** | `backend/app/domain/nexora_rules.py` | L370-377, L380-400 | `normalizar_estado_campana` y `crear_campana_dict` | Sanea, formatea e interpola cadenas de texto usando métodos nativos como `.strip()` (eliminar espacios), `.upper()` (normalizar códigos a mayúsculas), `.capitalize()` (capitalizar estados) y formateo de cadenas con f-strings para generación de fichas técnicas. |
| **8** | **Listas, tuplas y diccionarios** | `backend/app/domain/nexora_rules.py` | L12-46, L380-400 | Constantes de catálogo y `crear_campana_dict` | Emplea tuplas inmutables (`MODULOS`, `PLATAFORMAS`, `ESTADOS_VALIDOS`) para garantizar la integridad de valores fijos del sistema; listas dinámicas para gestionar colecciones de campañas y creadores; y diccionarios con claves semánticas para encapsular las respuestas de las operaciones. |
| **9** | **Vectores (Arreglos 1D)** | `backend/app/domain/nexora_rules.py` y `backend/app/guias_cli.py` | L223-263, L36-39 | `registrar_creador` y `_REGISTRO_CREADORES_VECTOR` | Administra un vector unidimensional posicional indexado de 8 elementos: `[codigo, nombre, nicho, ciudad, seguidores, engagement, tarifa, disponible]`, validando que cada posición almacene el tipo de dato correspondiente y preservando la inmutabilidad de la estructura. |
| **10** | **Ordenamiento y búsqueda de información** | `backend/app/domain/nexora_rules.py` | L206-221, L453-466 | `buscar_indice_por_codigo` y `ordenar_campanas` | Ejecuta búsqueda lineal secuencial insensible a mayúsculas retornando la posición numérica del creador en el vector (`-1` si no existe); y realiza ordenamiento funcional bidireccional sobre campañas utilizando `sorted(..., reverse=not ascendente)`. |
| **11** | **Matrices (Arreglos 2D)** | `backend/app/domain/nexora_rules.py` y `backend/app/guias_cli.py` | L525-567, L57-83 | `analizar_matriz_rendimiento` y `registrar_matriz_rendimiento` | Procesa una matriz bidimensional de 3 filas x 3 columnas (3 campañas x 3 jornadas: Lunes, Miércoles y Viernes), calculando matemáticamente la suma acumulada por filas, la suma por columnas de cada jornada, el total general recaudado y el promedio ponderado por celda. |
| **12** | **Funciones y procedimientos** | `backend/app/domain/nexora_rules.py` vs `backend/app/guias_cli.py` | L573-577, L86-94 | `calcular_comision_nexora` vs `mostrar_ficha_campana` | Implementa funciones puras de cálculo matemático que reciben parámetros y devuelven valores numéricos calculados (`return float`), diferenciadas estrictamente de procedimientos de consola que ejecutan efectos visuales de impresión por pantalla sin retornar ningún valor (`return None`). |
| **13** | **Parámetros y valores de retorno** | `backend/app/domain/nexora_rules.py` | L580-584, L587-596 | `calcular_costo_total_campana` y `calcular_engagement_rate` | Diseña firmas de subalgoritmos con definición formal de argumentos obligatorios y argumentos opcionales con valores por defecto (`tasa: float = 0.10`), validando entradas numéricas y devolviendo resultados calculados y redondeados con `return`. |
| **14** | **Funciones `lambda`** | `backend/app/domain/nexora_rules.py` | L461-465 | `ordenar_campanas` | Aplica una función anónima in-line mediante la instrucción `lambda` como clave extractora de ordenación: `key=lambda campana: float(campana.get("presupuesto", 0.0))`, permitiendo ordenar catálogos de campañas dinámicamente según su monto asignado. |
| **15** | **Variables locales y globales** | `backend/app/domain/nexora_rules.py` y `backend/app/guias_cli.py` | L12-46 (globales), L281-285 (locales) | Constantes de módulo vs `calcular_valor_colaboracion` | Emplea variables globales inmutables a nivel de módulo (`ESTADOS_VALIDOS`, `CAMPANAS_MATRIZ_DEFAULT`) accesibles en todo el archivo; y variables locales (`subtotal`, `tasa_descuento`, `descuento`) cuyo ciclo de vida y ámbito de memoria queda estrictamente confinado dentro de la función ejecutora. |
| **16** | **Lectura y escritura de archivos planos** | `backend/app/domain/persistencia.py` | L21-39, L42-83 | `guardar_campanas_archivo` y `cargar_campanas_archivo` | Almacena y recupera datos permanentes en disco usando el administrador de contexto `with open(..., mode="w"/"r", encoding="utf-8")`, serializando estructuras JSON y gestionando excepciones controladas mediante `try / except FileNotFoundError` para evitar fallos si el archivo aún no existe. |
| **17** | **Lectura y escritura de Excel (`openpyxl`)** | `backend/app/domain/excel_manager.py` | L34-88, L91-155 | `exportar_campanas_excel` e `importar_campanas_excel` | Automatiza hojas de cálculo mediante `openpyxl`: genera libros `.xlsx` insertando encabezados descriptivos con `hoja.append(...)` y aplicando formato visual; e importa datos masivos con `load_workbook(data_only=True)`, instanciando activamente objetos `Campana` y `CampanaPremium`. |
| **18** | **Clases y objetos** | `backend/app/domain/models.py` | L15-180, L183-245 | `Campana` y `CampanaPremium` | Modela las entidades centrales del negocio como clases POO completas con constructor `__init__(self, ...)`, atributos protegidos y métodos operativos, permitiendo instanciar objetos reales que conviven e interactúan dentro del flujo principal de la aplicación. |
| **19** | **Atributos y métodos de instancia** | `backend/app/domain/models.py` | L21-41, L131-143 | `Campana.__init__`, `calcular_comision` y `to_dict` | Define atributos de estado de instancia protegidos (`_codigo`, `_titulo`, `_nicho`, `_presupuesto`, `_min_seguidores`, `_estado`) y provee métodos de instancia que calculan cobros operativos y convierten el objeto a diccionario para interoperabilidad. |
| **20** | **Getters y setters (`@property`)** | `backend/app/domain/models.py` | L73-93, L114-125 | `@property def presupuesto` y `@presupuesto.setter` | Establece encapsulamiento estricto controlando la lectura y modificación de variables privadas: el setter de `presupuesto` valida que el monto sea un número `>= $100.0 USD` disparando `ValueError` en caso contrario; y el setter de `estado` restringe la asignación a la tupla `ESTADOS_VALIDOS`. |
| **21** | **Herencia** | `backend/app/domain/models.py` | L183-245 | `class CampanaPremium(Campana):` | Implementa herencia directa entre una Clase Base (`Campana`) y una Clase Derivada (`CampanaPremium`), donde la subclase reutiliza los atributos y la lógica de validación de la clase padre mediante `super().__init__(...)` y añade propiedades exclusivas como `soporte_dedicado`. |
| **22** | **Sobrescritura de métodos** | `backend/app/domain/models.py` | L214-220 | `CampanaPremium.calcular_comision` | Demuestra polimorfismo mediante sobrescritura (override): mientras la clase base `Campana` cobra una comisión estándar del 10% (`presupuesto * 0.10`), la clase derivada `CampanaPremium` redefine este método cobrando una tasa preferencial reducida del **5%** (`presupuesto * 0.05`). |
| **23** | **Sobrescritura de operadores** | `backend/app/domain/models.py` | L146-151, L160-165, L167-180 | `Campana.__str__`, `__eq__` y `__add__` | Sobrescribe métodos mágicos dunder: `__str__` para imprimir una ficha legible en consola, `__eq__` para verificar igualdad lógica por código identificador único, y `__add__` para fusionar dos campañas sumando sus presupuestos y concatenando sus títulos con el operador suma (`c1 + c2`). |

---

## 5. DOCUMENTATION IN ENGLISH (BILINGUAL TECHNICAL AUDIT)

### General Information
- **Project Name:** NEXORA Platform
- **Student:** Sebastian Sepulveda
- **Institution:** Fundación de Estudios Superiores Comfanorte (FESC)
- **Academic Course:** Functional Design (Unit 3 - Learning Guide N.º 11)
- **Primary Technologies:** Python 3.13, openpyxl, pytest, FastAPI, TypeScript, React 18

### 23 Core Topics Cross-Reference Audit Table

| # | Topic | File | Lines | Function, class or method | Detailed explanation of what it does in the system |
|---|---|---|---|---|---|
| **1** | **Variables and data types** | `backend/app/domain/nexora_rules.py` | L52-93 | `clasificar_creador_y_tarifa` | Declares and handles strongly typed variables: integers (`seguidores: int`), floating-point values (`tarifa_usd: float`), booleans (`elegible_nexora_premium: bool`), strings (`nivel: str`), and structured dictionaries to classify creators into Nano, Micro, Mid-tier, or Macro tiers. |
| **2** | **Arithmetic, logical, and comparison operators** | `backend/app/domain/nexora_rules.py` | L112-131 | `evaluar_viabilidad_financiera` | Applies arithmetic (`*`, `-`), comparison (`>=`), and relational operators to compute total delivery costs (`rate * posts`) and contrast them against the brand budget (`difference = budget - total_cost; approved = difference >= 0`). |
| **3** | **Data input, output, and type casting** | `backend/app/guias_cli.py` | L114-129, L165-240 | `registrar_campana` and `iniciar_programa` | Gathers interactive keyboard inputs via `input()`, renders formatted output with `print()`, and performs explicit type conversions like `float(input("Budget: "))` and `int(input("Followers: "))` to process campaign registrations. |
| **4** | **Conditional control structures** | `backend/app/domain/nexora_rules.py` | L134-166 | `validar_contratacion` | Evaluates commercial contract authorizations using 3-tier nested conditional bifurcations `if/else`: first checks verified brand status, then verifies clean debt history, and finally confirms creator availability, setting a 15-day timeline. |
| **5** | **`while`, `for`, and nested loops** | `backend/app/guias_cli.py` and `backend/app/domain/nexora_rules.py` | L173-288 (cli), L318-363 (rules) | `iniciar_programa` and `emparejar_campanas_y_creadores` | Sustains interactive console execution via a continuous `while True` loop until '0' is entered; and runs a nested double loop (`for campana in campanas:` containing `for creador in creadores:`) to cross-match active campaigns against available creators. |
| **6** | **`break` and `continue` control flow** | `backend/app/domain/nexora_rules.py` | L468-479, L298-315 | `buscar_campana_por_codigo` and `filtrar_creadores_sin_infracciones` | Uses `break` to immediately stop sequential search iterations upon finding a campaign code match; and employs `continue` to skip non-compliant creators with active policy violations (`creador['infracciones'] == True`), raising security alerts. |
| **7** | **Character strings and formatting** | `backend/app/domain/nexora_rules.py` | L370-377, L380-400 | `normalizar_estado_campana` and `crear_campana_dict` | Sanitizes, formats, and transforms text strings using native methods: `.strip()` (whitespace removal), `.upper()` (uppercase normalization), `.capitalize()` (status formatting), and safe f-string interpolation for summary display. |
| **8** | **Lists, tuples, and dictionaries** | `backend/app/domain/nexora_rules.py` | L12-46, L380-400 | Module catalogs and `crear_campana_dict` | Employs immutable tuples (`MODULOS`, `PLATAFORMAS`, `ESTADOS_VALIDOS`) to guarantee constant integrity; mutable lists for dynamic campaign collections; and structured key-value dictionaries for API payload serialization. |
| **9** | **Vectors (1D Arrays)** | `backend/app/domain/nexora_rules.py` and `backend/app/guias_cli.py` | L223-263, L36-39 | `registrar_creador` and `_REGISTRO_CREADORES_VECTOR` | Maintains an 8-dimensional positionally indexed linear vector: `[codigo, nombre, nicho, ciudad, seguidores, engagement, tarifa, disponible]`, enforcing valid positional data types and preserving sequence immutability. |
| **10** | **Information sorting and search** | `backend/app/domain/nexora_rules.py` | L206-221, L453-466 | `buscar_indice_por_codigo` and `ordenar_campanas` | Executes case-insensitive linear searching returning vector index positions (`-1` if absent); and performs bidirectional sorting over campaign datasets using Python's `sorted(..., reverse=not ascendente)`. |
| **11** | **Matrices (2D Arrays)** | `backend/app/domain/nexora_rules.py` and `backend/app/guias_cli.py` | L525-567, L57-83 | `analizar_matriz_rendimiento` and `registrar_matriz_rendimiento` | Evaluates a 3x3 two-dimensional matrix (3 campaigns across 3 shifts: Monday, Wednesday, Friday), computing row-wise sums, column-wise daily sums, cumulative gross revenue, and weighted average cell yield. |
| **12** | **Functions and procedures** | `backend/app/domain/nexora_rules.py` vs `backend/app/guias_cli.py` | L573-577, L86-94 | `calcular_comision_nexora` vs `mostrar_ficha_campana` | Contrasts pure computational functions taking parameters and returning numeric values (`return float`) against console interface procedures executing display I/O side effects without returning data (`return None`). |
| **13** | **Parameters and return values** | `backend/app/domain/nexora_rules.py` | L580-584, L587-596 | `calcular_costo_total_campana` and `calcular_engagement_rate` | Declares formal subalgorithm signatures with type hints for required and default arguments (`tasa: float = 0.10`), validating input values and returning formatted numeric calculations with `return`. |
| **14** | **`lambda` anonymous functions** | `backend/app/domain/nexora_rules.py` | L461-465 | `ordenar_campanas` | Uses an in-line anonymous lambda expression as a sorting extractor key: `key=lambda campana: float(campana.get("presupuesto", 0.0))`, sorting campaign entities dynamically by budget. |
| **15** | **Local and global variables** | `backend/app/domain/nexora_rules.py` and `backend/app/guias_cli.py` | L12-46 (globals), L281-285 (locals) | Global catalogs vs `calcular_valor_colaboracion` | Employs immutable module-level global variables (`ESTADOS_VALIDOS`, `CAMPANAS_MATRIZ_DEFAULT`); and local variables (`subtotal`, `tasa_descuento`, `descuento`) whose lifecycles remain strictly confined to their executing function scope. |
| **16** | **Flat file reading and writing** | `backend/app/domain/persistencia.py` | L21-39, L42-83 | `guardar_campanas_archivo` and `cargar_campanas_archivo` | Persists and loads data records on disk using `with open(..., mode="w"/"r", encoding="utf-8")`, serializing JSON datasets and managing controlled exceptions with `try / except FileNotFoundError` to handle missing files gracefully. |
| **17** | **Excel reading and writing (`openpyxl`)** | `backend/app/domain/excel_manager.py` | L34-88, L91-155 | `exportar_campanas_excel` and `importar_campanas_excel` | Automates spreadsheets via `openpyxl`: exports styled `.xlsx` workbooks appending descriptive headers with `hoja.append(...)`; and bulk-imports records via `load_workbook(data_only=True)`, instantiating active `Campana` and `CampanaPremium` objects. |
| **18** | **Classes and objects** | `backend/app/domain/models.py` | L15-180, L183-245 | `Campana` and `CampanaPremium` | Models core business entities as full Object-Oriented classes featuring `__init__(self, ...)` constructors, member variables, and operational methods, instantiating live objects within interactive workflows. |
| **19** | **Attributes and instance methods** | `backend/app/domain/models.py` | L21-41, L131-143 | `Campana.__init__`, `calcular_comision`, and `to_dict` | Defines protected instance state variables (`_codigo`, `_titulo`, `_nicho`, `_presupuesto`, `_min_seguidores`, `_estado`) and behavioral instance methods calculating operational fees and serialization dictionaries. |
| **20** | **Getters and setters (`@property`)** | `backend/app/domain/models.py` | L73-93, L114-125 | `@property def presupuesto` and `@presupuesto.setter` | Implements rigorous encapsulation protecting private attributes: the `presupuesto` setter enforces numeric values `>= $100.0 USD` raising `ValueError` otherwise; while the `estado` setter strictly enforces `ESTADOS_VALIDOS` membership. |
| **21** | **Inheritance** | `backend/app/domain/models.py` | L183-245 | `class CampanaPremium(Campana):` | Demonstrates hierarchical OOP inheritance between Base Class (`Campana`) and Derived Subclass (`CampanaPremium`), reusing base attributes via `super().__init__(...)` and adding exclusive VIP attributes like `soporte_dedicado`. |
| **22** | **Method overriding (Polymorphism)** | `backend/app/domain/models.py` | L214-220 | `CampanaPremium.calcular_comision` | Demonstrates polymorphism through method overriding: while the base `Campana` class charges a standard 10% platform fee (`budget * 0.10`), `CampanaPremium` overrides this behavior by charging a corporate **5%** rate (`budget * 0.05`). |
| **23** | **Operator overloading (Dunder methods)** | `backend/app/domain/models.py` | L146-151, L160-165, L167-180 | `Campana.__str__`, `__eq__`, and `__add__` | Overloads special magic dunder methods: `__str__` for human-readable console representation, `__eq__` for logical identity comparison by unique code, and `__add__` to merge two campaigns consolidating budgets and titles (`c1 + c2`). |

---

## 6. VALIDACIÓN Y VERIFICACIÓN DE CALIDAD (QA)

Toda la implementación fue validada exhaustivamente mediante pruebas automatizadas:
- **Suite Guía 11:** [test_guia_11.py](file:///c:/Users/DOC_DESARROLLADOR/Nexora/backend/tests/test_guia_11.py) (15 pruebas unitarias cubriendo POO, setters, operadores dunder, persistencia plana, integración Excel y consola interactiva).
- **Suite Consolidada del Backend:** 51 pruebas ejecutadas y aprobadas (`pytest backend/tests/ -v`).
- **Estado de Compilación del Frontend:** TypeScript verificado sin errores (`npm run build`).
