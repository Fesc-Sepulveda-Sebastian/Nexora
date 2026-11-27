# DOCUMENTACIÓN TÉCNICA — SISTEMA NEXORA
**Guía de Aprendizaje N.º 11 — Diseño Funcional (Unidad 3)**  
**Institución:** Fundación de Estudios Superiores Comfanorte (FESC)  
**Estudiante:** Sebastian Sepulveda  
**Fecha:** Noviembre 2026  
**Repositorio:** [https://github.com/Fesc-Sepulveda-Sebastian/Nexora.git](https://github.com/Fesc-Sepulveda-Sebastian/Nexora.git)  

---

## 1. INFORMACIÓN GENERAL DEL PROYECTO

### Descripción General
**NEXORA** es un ecosistema digital y marketplace para la gestión, cotización y contratación transparente entre marcas patrocinadoras y creadores de contenido (influencers). El sistema resuelve los problemas tradicionales de asimetría de información mediante:
- Clasificación paramétrica de creadores por volumen de audiencia (Nano, Micro, Medio, Macro) y engagement.
- Reglas financieras inmutables para el cálculo de presupuestos, costos de pauta, comisiones y liberación de pagos condicionados (Escrow).
- Motor de emparejamiento inteligente (Matchmaking) con filtro estricto de seguridad para excluir perfiles con infracciones activas.
- Módulos de persistencia permanente en archivos planos (`.json`/`.txt`) y hojas de cálculo Excel (`.xlsx`) mediante `openpyxl`.
- Arquitectura robusta basada en Programación Orientada a Objetos (POO) con encapsulamiento estricto, herencia, polimorfismo y sobrecarga de operadores.

### Objetivo
Diseñar, refactorizar e integrar funcionalmente los 23 conceptos nucleares de programación (Fundamentos, Estructuras Repetitivas y de Datos, Subalgoritmos, Manejo de Archivos y POO) dentro del aplicativo NEXORA, garantizando un código limpio, modular, retrocompatible y validado por pruebas automatizadas exhaustivas.

### Tecnologías y Bibliotecas
- **Lenguaje:** Python 3.13 / TypeScript 5.5
- **Backend Framework:** FastAPI 0.115.0 / Starlette
- **Manipulación de Excel:** `openpyxl` 3.1.5
- **Testing:** `pytest` 9.1.1, `pytest-cov`, `anyio`
- **Frontend Framework:** React 18, Vite, TailwindCSS
- **Persistencia y Validación:** `json`, `pathlib`, `pydantic` v2, `SQLModel`

---

## 2. ESTRUCTURA DE ARCHIVOS Y CARPETAS (ÁRBOL DEL PROYECTO)

```text
Nexora/
├── backend/
│   ├── app/
│   │   ├── domain/
│   │   │   ├── __init__.py            # Exportaciones de dominio (POO, persistencia y Excel)
│   │   │   ├── excel_manager.py       # Exportación e importación Excel con openpyxl
│   │   │   ├── models.py              # Clases Campana y CampanaPremium (POO, @property, dunders)
│   │   │   ├── nexora_rules.py        # Funciones puras de negocio (Guías 01 a 10)
│   │   │   └── persistencia.py        # Lectura/escritura en archivos planos (with open)
│   │   ├── api/                       # Endpoints REST de FastAPI
│   │   ├── core/                      # Seguridad JWT, hashing bcrypt y middleware
│   │   ├── guias_cli.py               # Interfaz interactiva de consola (Guías 01 a 11)
│   │   └── main.py                    # Punto de entrada de la API FastAPI
│   ├── data_ejemplo/                  # Archivos complementarios de prueba
│   │   ├── auditoria_nexora_ejemplo.txt
│   │   ├── campanas_nexora_ejemplo.json
│   │   └── catalogo_campanas_ejemplo.xlsx
│   ├── tests/
│   │   ├── test_guia_11.py            # Suite de pruebas unitarias para POO, Excel y Archivos
│   │   ├── test_guides_01_10.py       # Pruebas académicas de Guías 01 a 10
│   │   └── test_api_complete.py       # Pruebas de integración de la API
│   ├── programa_NEXORA.py             # Punto de entrada unificado de prototipo (Guías 05–11)
│   ├── pytest.ini                     # Configuración de pytest
│   └── requirements.txt               # Dependencias del backend (incluye openpyxl)
├── frontend/                          # Interfaz web React + Vite + TailwindCSS
├── scripts/
│   └── run-all-tests.ps1              # Automatización unificada de pruebas
├── DOCUMENTACION_TECNICA.md           # Este documento de especificación técnica bilingüe
└── README.md                          # Guía de arquitectura general del repositorio
```

---

## 3. INSTRUCCIONES DE INSTALACIÓN Y EJECUCIÓN

### Requisitos Previos
- Python 3.11 o superior instalado.
- Node.js 18+ (opcional para el frontend).

### 1. Instalación de Dependencias del Backend
```powershell
cd backend
pip install -r requirements.txt
```

### 2. Ejecución del Prototipo Académico Interactivo (Consola)
Para interactuar con el menú modular de las Guías 01 a 11 (incluyendo demostraciones POO, guardado en archivo plano y exportación/importación Excel):
```powershell
python backend/programa_NEXORA.py
```
*O alternativamente:*
```powershell
python backend/app/guias_cli.py
```

### 3. Ejecución de la Suite Completa de Pruebas
Para verificar la integridad técnica de los 23 temas y la suite de pruebas automatizadas:
```powershell
python -m pytest backend/tests/test_guia_11.py -v
```
Para ejecutar toda la suite de pruebas del backend (51 tests):
```powershell
python -m pytest backend/tests/ -v
```

---

## 4. AUDITORÍA DE LOS 23 TEMAS OBLIGATORIOS (SECCIÓN EN ESPAÑOL)

| # | Tema | Archivo (ruta) | Función, clase o método | Descripción de su aplicación en el sistema |
|---|---|---|---|---|
| **1** | **Variables y tipos de datos** | `backend/app/domain/nexora_rules.py` | `clasificar_creador_y_tarifa` (L52-93) | Manejo de tipos primitivos fuertemente tipados: enteros (`seguidores: int`), flotantes (`tarifa_usd: float`), booleanos (`elegible_nexora_premium: bool`), cadenas (`nivel: str`) y diccionarios estructurados. |
| **2** | **Operadores aritméticos, lógicos y de comparación** | `backend/app/domain/nexora_rules.py` | `evaluar_viabilidad_financiera` (L112-131) | Aplicación de operadores aritméticos (`*`, `-`), de comparación (`>=`) y relacionales lógicos para calcular el costo total de pauta (`tarifa * publicaciones`) y contrastarlo contra el presupuesto (`diferencia >= 0`). |
| **3** | **Entrada, salida y conversión de datos** | `backend/app/guias_cli.py` | `registrar_campana` (L110-125) e `iniciar_programa` (L155-240) | Captura interactiva por teclado con `input()`, salida formateada en consola con `print()` y conversión explícita de tipos de datos: `float(input(...))` e `int(input(...))`. |
| **4** | **Estructuras condicionales** | `backend/app/domain/nexora_rules.py` | `validar_contratacion` (L134-166) | Bifurcaciones condicionales anidadas en 3 niveles (`if / elif / else`): verifica marca verificada -> solvencia financiera (sin deudas) -> creador disponible, aprobando plazo estándar de 15 días. |
| **5** | **Ciclos `while`, `for` y ciclos anidados** | `backend/app/guias_cli.py` y `backend/app/domain/nexora_rules.py` | `iniciar_programa` (L173-240) y `emparejar_campanas_y_creadores` (L318-363) | Bucle `while True` interactivo que mantiene la ejecución activa del menú de consola hasta ingresar '0'; y ciclo `for campana` anidado internamente con `for creador` para el cruce matricial de compatibilidad. |
| **6** | **Instrucciones `break` y `continue`** | `backend/app/domain/nexora_rules.py` | `buscar_campana_por_codigo` (L468-479) y `filtrar_creadores_sin_infracciones` (L298-315) | Uso de `break` para detención inmediata y óptima al hallar la coincidencia de campaña; y uso de `continue` para omitir y alertar perfiles que posean infracciones activas (`creador['infracciones'] == True`). |
| **7** | **Cadenas de caracteres** | `backend/app/domain/nexora_rules.py` | `normalizar_estado_campana` (L370-377) y `crear_campana_dict` (L380-400) | Transformación, saneamiento y validación de texto usando métodos nativos: `.strip()`, `.upper()`, `.lower()`, `.capitalize()`, concatenación e interpolación segura con f-strings. |
| **8** | **Listas, tuplas y diccionarios** | `backend/app/domain/nexora_rules.py` | Catálogos globales (L12-46) y retornos de funciones | Tuplas inmutables (`MODULOS`, `PLATAFORMAS`, `ESTADOS_VALIDOS`); listas mutables para el almacenamiento del catálogo (`List[Dict]`); y diccionarios clave-valor para empaquetar parámetros de respuesta. |
| **9** | **Vectores** | `backend/app/domain/nexora_rules.py` y `backend/app/guias_cli.py` | `registrar_creador` (L223-263) y `_REGISTRO_CREADORES_VECTOR` (L36-39) | Representación vectorial posicional indexada de 8 dimensiones: `[codigo, nombre, nicho, ciudad, seguidores, engagement, tarifa, disponible]` asegurando inmutabilidad en el catálogo. |
| **10** | **Ordenamiento y búsqueda de información** | `backend/app/domain/nexora_rules.py` | `buscar_indice_por_codigo` (L206-221) y `ordenar_campanas` (L453-466) | Algoritmo de búsqueda secuencial insensible a mayúsculas con retorno de índice (`-1` si no existe); y ordenamiento bidireccional de campañas mediante `sorted(..., reverse=not ascendente)`. |
| **11** | **Matrices** | `backend/app/domain/nexora_rules.py` y `backend/app/guias_cli.py` | `analizar_matriz_rendimiento` (L525-567) y `registrar_matriz_rendimiento` (L53-79) | Matriz bidimensional de 3x3 (3 campañas x 3 jornadas de lunes, miércoles y viernes) procesando sumas por filas, sumas por columnas, total acumulado y promedio ponderado por celda. |
| **12** | **Funciones y procedimientos** | `backend/app/domain/nexora_rules.py` vs `backend/app/guias_cli.py` | `calcular_comision_nexora` (L573) vs `mostrar_ficha_campana` (L82) | Funciones matemáticas puras con cálculo y valor de retorno (`float`) diferenciadas de procedimientos de interfaz que ejecutan I/O sin retornar datos (`return None`). |
| **13** | **Parámetros y valores de retorno** | `backend/app/domain/nexora_rules.py` | `calcular_costo_total_campana` (L580-584) y `calcular_engagement_rate` (L587-596) | Firmas de subalgoritmos con tipado formal de argumentos obligatorios, argumentos predeterminados (`tasa: float = 0.10`) y valores de retorno numéricos formateados. |
| **14** | **Funciones `lambda`** | `backend/app/domain/nexora_rules.py` | `ordenar_campanas` (L463) | Expresión anónima in-line empleada como criterio de ordenamiento: `key=lambda campana: float(campana.get("presupuesto", 0.0))`. |
| **15** | **Variables locales y globales** | `backend/app/domain/nexora_rules.py` y `backend/app/guias_cli.py` | Constantes globales (L12-46) vs variables de función | Ámbito global para constantes inmutables del sistema (`ESTADOS_VALIDOS`, `PLATAFORMAS`); y ámbito local para variables efímeras de cálculo (`subtotal`, `tasa_descuento`, `codigo_norm`). |
| **16** | **Lectura y escritura de archivos planos** | `backend/app/domain/persistencia.py` | `guardar_campanas_archivo` (L21-39) y `cargar_campanas_archivo` (L42-83) | Persistencia física en disco usando context manager `with open(..., mode="w"/"r", encoding="utf-8")` con control de excepciones `FileNotFoundError`, archivos vacíos y `json.JSONDecodeError`. |
| **17** | **Lectura y escritura de Excel** | `backend/app/domain/excel_manager.py` | `exportar_campanas_excel` (L34-88) e `importar_campanas_excel` (L91-155) | Integración con biblioteca `openpyxl`: generación de `.xlsx` con fila de encabezados descriptivos vía `hoja.append(...)`, y lectura masiva con `load_workbook(data_only=True)` instanciando entidades en el catálogo activo. |
| **18** | **Clases y objetos** | `backend/app/domain/models.py` | `Campana` (L15-180) y `CampanaPremium` (L183-245) | Modelado formal de entidades de negocio del dominio mediante clases con constructor `__init__`, encapsulamiento e instanciación de objetos activos en el flujo del sistema. |
| **19** | **Atributos y métodos de instancia** | `backend/app/domain/models.py` | `Campana.calcular_comision`, `calcular_costo_total`, `to_dict`, `from_dict` | Atributos de estado protegidos (`_presupuesto`, `_codigo`, `_estado`) y métodos de instancia operativos que calculan tarifas y serializan la entidad. |
| **20** | **Getters y setters (`@property`)** | `backend/app/domain/models.py` | `@property def presupuesto` y `@presupuesto.setter` (L73-93) | Encapsulamiento con control de acceso y validación activa: dispara `ValueError` si el presupuesto es `< $100.0 USD` o si el estado asignado no pertenece a `ESTADOS_VALIDOS`. |
| **21** | **Herencia** | `backend/app/domain/models.py` | `class CampanaPremium(Campana):` (L183-245) | Especialización de clase base donde la subclase derivada hereda la estructura de `Campana`, reutilizando el constructor base mediante `super().__init__(...)` e incorporando atributos VIP (`soporte_dedicado`). |
| **22** | **Sobrescritura de métodos** | `backend/app/domain/models.py` | `CampanaPremium.calcular_comision` (L214-220) | Polimorfismo por sobrescritura de método: la clase derivada sustituye la comisión del 10% de la clase base por una tarifa preferencial corporativa del **5%**, adaptando automáticamente `calcular_costo_total()`. |
| **23** | **Sobrescritura de operadores** | `backend/app/domain/models.py` | `__str__` (L146), `__eq__` (L160) y `__add__` (L167-180) | Sobrescritura de métodos dunder: `__str__` para ficha descriptiva legible, `__eq__` para igualdad lógica por código unívoco, y `__add__` para fusionar dos campañas consolidando títulos y sumando presupuestos (`c1 + c2`). |

---

## 5. DOCUMENTATION IN ENGLISH (BILINGUAL TECHNICAL AUDIT)

### General Information
- **Project Name:** NEXORA Platform
- **Student:** Sebastian Sepulveda
- **Institution:** Fundación de Estudios Superiores Comfanorte (FESC)
- **Course:** Functional Design (Unit 3 - Guía de Aprendizaje N.º 11)
- **Primary Technologies:** Python 3.13, openpyxl, pytest, FastAPI, TypeScript

### 23 Core Technical Topics Audit Table

| # | Topic | File (path) | Function, class or method | Description of its application within the system |
|---|---|---|---|---|
| **1** | **Variables and data types** | `backend/app/domain/nexora_rules.py` | `clasificar_creador_y_tarifa` (L52-93) | Explicit usage of strongly typed variables: integers (`seguidores: int`), floating-point numbers (`tarifa_usd: float`), booleans (`elegible_nexora_premium: bool`), strings (`nivel: str`), and structured dictionaries. |
| **2** | **Arithmetic, logical, and comparison operators** | `backend/app/domain/nexora_rules.py` | `evaluar_viabilidad_financiera` (L112-131) | Application of arithmetic (`*`, `-`), relational (`>=`), and logical operators to compute total ad delivery cost (`rate * posts`) and contrast it against the brand budget (`difference >= 0`). |
| **3** | **Data input, output, and type casting** | `backend/app/guias_cli.py` | `registrar_campana` (L110-125) and `iniciar_programa` (L155-240) | Interactive keyboard capture using `input()`, formatted console rendering with `print()`, and strict explicit casting using `float(input(...))` and `int(input(...))`. |
| **4** | **Conditional control structures** | `backend/app/domain/nexora_rules.py` | `validar_contratacion` (L134-166) | Nested 3-tier conditional control structure (`if / elif / else`): verifies verified brand status -> debt-free financial solvency -> influencer availability, approving standard 15-day contracts. |
| **5** | **`while`, `for`, and nested loops** | `backend/app/guias_cli.py` and `backend/app/domain/nexora_rules.py` | `iniciar_programa` (L173-240) and `emparejar_campanas_y_creadores` (L318-363) | Interactive `while True` event loop sustaining console execution until '0' is pressed; and nested `for campana` with internal `for creador` for cross-entity matching matrices. |
| **6** | **`break` and `continue` control flow** | `backend/app/domain/nexora_rules.py` | `buscar_campana_por_codigo` (L468-479) and `filtrar_creadores_sin_infracciones` (L298-315) | Execution of `break` for optimal early loop termination upon finding a matching campaign; and `continue` to skip and record security alerts for non-compliant creators (`infracciones == True`). |
| **7** | **Character strings and formatting** | `backend/app/domain/nexora_rules.py` | `normalizar_estado_campana` (L370-377) and `crear_campana_dict` (L380-400) | Text normalization and sanitization using built-in methods: `.strip()`, `.upper()`, `.lower()`, `.capitalize()`, string joins, and safe f-string interpolation. |
| **8** | **Lists, tuples, and dictionaries** | `backend/app/domain/nexora_rules.py` | Global catalogs (L12-46) and function returns | Immutable tuples (`MODULOS`, `PLATAFORMAS`, `ESTADOS_VALIDOS`); mutable lists for campaign catalog sequences (`List[Dict]`); and key-value dictionaries for API payload serialization. |
| **9** | **Vectors (1D Arrays)** | `backend/app/domain/nexora_rules.py` and `backend/app/guias_cli.py` | `registrar_creador` (L223-263) and `_REGISTRO_CREADORES_VECTOR` (L36-39) | Positional indexed 8-dimensional vector: `[codigo, nombre, nicho, ciudad, seguidores, engagement, tarifa, disponible]` enforcing immutable state updates. |
| **10** | **Information sorting and search** | `backend/app/domain/nexora_rules.py` | `buscar_indice_por_codigo` (L206-221) and `ordenar_campanas` (L453-466) | Case-insensitive linear search algorithm returning vector index (`-1` if missing); and bidirectional campaign budget sorting via `sorted(..., reverse=not ascendente)`. |
| **11** | **Matrices (2D Arrays)** | `backend/app/domain/nexora_rules.py` and `backend/app/guias_cli.py` | `analizar_matriz_rendimiento` (L525-567) and `registrar_matriz_rendimiento` (L53-79) | 3x3 two-dimensional matrix (3 campaigns x 3 weekday shifts) calculating row sums, column sums, grand total revenue, and weighted average cell yield. |
| **12** | **Functions and procedures** | `backend/app/domain/nexora_rules.py` vs `backend/app/guias_cli.py` | `calcular_comision_nexora` (L573) vs `mostrar_ficha_campana` (L82) | Pure computational functions returning computed values (`float`) contrasted against interface procedures executing console I/O side effects (`return None`). |
| **13** | **Parameters and return values** | `backend/app/domain/nexora_rules.py` | `calcular_costo_total_campana` (L580-584) and `calcular_engagement_rate` (L587-596) | Formal subalgorithm signatures with type hints for required arguments, default parameters (`tasa: float = 0.10`), and formatted numeric return values. |
| **14** | **`lambda` anonymous functions** | `backend/app/domain/nexora_rules.py` | `ordenar_campanas` (L463) | Anonymous lambda expression used as sorting key: `key=lambda campana: float(campana.get("presupuesto", 0.0))`. |
| **15** | **Local and global variables** | `backend/app/domain/nexora_rules.py` and `backend/app/guias_cli.py` | Global constants (L12-46) vs internal function scopes | Global module scope for immutable system definitions (`ESTADOS_VALIDOS`); and local scope for function-bound variables (`subtotal`, `tasa_descuento`). |
| **16** | **Flat file reading and writing** | `backend/app/domain/persistencia.py` | `guardar_campanas_archivo` (L21-39) and `cargar_campanas_archivo` (L42-83) | Disk persistence using context manager `with open(..., mode="w"/"r", encoding="utf-8")` with robust exception handling for `FileNotFoundError`, empty files, and `json.JSONDecodeError`. |
| **17** | **Excel reading and writing (`openpyxl`)** | `backend/app/domain/excel_manager.py` | `exportar_campanas_excel` (L34-88) and `importar_campanas_excel` (L91-155) | Spreadsheet automation using `openpyxl`: exports styled `.xlsx` workbooks with headers via `hoja.append(...)`, and bulk imports rows via `load_workbook(data_only=True)` instantiating active domain models. |
| **18** | **Classes and objects** | `backend/app/domain/models.py` | `Campana` (L15-180) and `CampanaPremium` (L183-245) | Domain-driven Object-Oriented model with constructors (`__init__`), instance state encapsulation, and live runtime instantiation within console workflows. |
| **19** | **Attributes and instance methods** | `backend/app/domain/models.py` | `Campana.calcular_comision`, `calcular_costo_total`, `to_dict`, `from_dict` | Protected member attributes (`_presupuesto`, `_codigo`, `_estado`) and behavioral instance methods computing financial fees and serializing data. |
| **20** | **Getters and setters (`@property`)** | `backend/app/domain/models.py` | `@property def presupuesto` and `@presupuesto.setter` (L73-93) | Controlled property access with active validation logic: raises `ValueError` if campaign budget is `< $100.0 USD` or if status does not match `ESTADOS_VALIDOS`. |
| **21** | **Inheritance** | `backend/app/domain/models.py` | `class CampanaPremium(Campana):` (L183-245) | OOP specialization where derived subclass inherits from `Campana`, delegates initialization via `super().__init__(...)`, and introduces VIP attributes (`soporte_dedicado`). |
| **22** | **Method overriding (Polymorphism)** | `backend/app/domain/models.py` | `CampanaPremium.calcular_comision` (L214-220) | Method overriding: derived class overrides the base 10% platform fee with a reduced corporate **5%** commission, automatically updating `calcular_costo_total()`. |
| **23** | **Operator overloading (Dunder methods)** | `backend/app/domain/models.py` | `__str__` (L146), `__eq__` (L160), and `__add__` (L167-180) | Special dunder method overloading: `__str__` for human-readable output, `__eq__` for campaign code identity comparison, and `__add__` for campaign merging and budget consolidation (`c1 + c2`). |

---

## 6. VALIDACIÓN Y VERIFICACIÓN DE CALIDAD (QA)

Toda la implementación fue verificada mediante una suite automatizada de pruebas unitarias y de integración:
- **Pruebas de la Guía 11:** [test_guia_11.py](file:///c:/Users/DOC_DESARROLLADOR/Nexora/backend/tests/test_guia_11.py) (15 pruebas unitarias cubriendo POO, setters, operadores dunder, persistencia plana, integración Excel e interfaz interactiva).
- **Pruebas académicas de Guías 01 a 10:** [test_guides_01_10.py](file:///c:/Users/DOC_DESARROLLADOR/Nexora/backend/tests/test_guides_01_10.py).
- **Resultado consolidado de ejecución:** `51 passed in 48.73s` con 100% de aserciones aprobadas y 0 fallos.
