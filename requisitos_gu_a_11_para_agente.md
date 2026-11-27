# ESPECIFICACIÓN DE REQUISITOS - GUÍA DE APRENDIZAJE N.º 11
**Asignatura:** Diseño Funcional (Unidad 3)  
**Institución:** FESC  
**Objetivo para el Agente de IA:** Auditar, refactorizar e integrar nuevas funcionalidades de Manejo de Archivos, Excel (`openpyxl`) y Programación Orientada a Objetos (POO) sobre el proyecto existente en Python, y finalmente generar la documentación técnica bilingüe.

---

## 1. REGLAS DE ORO DE INTEGRACIÓN
1. **Un solo proyecto unificado:** NO crear scripts sueltos ni aplicativos independientes para demostrar los temas. Todo debe integrarse armoniosamente en el flujo principal del proyecto actual.
2. **Retrocompatibilidad:** Todas las funcionalidades desarrolladas en guías anteriores (Unidades 1 y 2) deben seguir funcionando sin errores tras la refactorización.
3. **Código limpio y documentado:** Incluir docstrings y comentarios explicativos en español en las nuevas clases, métodos y módulos.

---

## 2. REQUISITOS FUNCIONALES Y TÉCNICOS A IMPLEMENTAR

### A. Manejo de Archivos Planos (Persistencia)
- **Propósito:** Almacenar y recuperar información de manera permanente para evitar pérdida de datos al cerrar el programa.
- **Requerimientos:**
  1. Guardar información generada por el sistema usando el administrador de contexto `with open(..., encoding="utf-8")`.
  2. Leer información previamente almacenada y cargarla al iniciar o ejecutar el programa.
  3. Implementar manejo de excepciones (`try / except`) para controlar archivos inexistentes (`FileNotFoundError`), archivos vacíos o errores de lectura/escritura.

### B. Integración con Excel (`openpyxl`)
- **Dependencia:** Asegurar que `openpyxl` esté incluido en `requirements.txt` (o documentado para `pip install openpyxl`).
- **Requerimientos:**
  1. **Exportación:** Generar un archivo `.xlsx` con datos reales del proyecto, incluyendo una fila inicial de encabezados descriptivos (`hoja.append([...])`).
  2. **Importación:** Leer datos desde un archivo `.xlsx` usando `load_workbook()` e integrar los registros leídos directamente dentro de una funcionalidad activa del aplicativo (ej. carga masiva o actualización de inventario/registros).

### C. Programación Orientada a Objetos (POO)
1. **Clases y Objetos:**
   - Identificar una entidad principal del dominio del proyecto y modelarla como una `class`.
   - Implementar constructor `__init__(self, ...)` con sus atributos correspondientes.
   - Implementar métodos de instancia que ejecuten operaciones reales de la entidad.
   - Instanciar y utilizar objetos de esta clase en el flujo principal del programa.
2. **Encapsulamiento (Getters y Setters):**
   - Seleccionar atributos clave de una clase e implementar acceso controlado mediante decoradores `@property` y `@<atributo>.setter`.
   - Incluir validaciones lógicas dentro de los *setters* (ej. lanzar `ValueError` o manejar error si se ingresan valores negativos, vacíos o fuera de rango).
3. **Herencia y Sobrescritura de Métodos:**
   - Definir una **Clase Base** y al menos una **Clase Derivada** (`class Hija(Padre):`) con sentido lógico dentro del negocio del aplicativo.
   - Reutilizar atributos/métodos de la clase padre (usando `super().__init__(...)` si aplica) y **sobrescribir** al menos un método en la clase derivada para especializar su comportamiento.
4. **Sobrescritura de Operadores (Métodos Especiales):**
   - Implementar al menos un método especial (`dunder method`) con utilidad coherente en el sistema:
     - `__str__(self)`: Representación textual legible del objeto al hacer `print()`.
     - `__eq__(self, otro)`: Comparación lógica de igualdad (`==`) entre dos objetos (ej. comparar por ID o código único).
     - `__add__(self, otro)`: Operación de suma (`+`) entre dos objetos (ej. sumar cantidades, montos o fusionar registros).
   - *Nota:* Se prioriza implementar `__str__` acompañado de `__eq__` o `__add__` para evidenciar explícitamente la sobrescritura de operadores.

---

## 3. AUDITORÍA DE COBERTURA DE TEMAS (UNIDADES 1, 2 Y 3)
Antes de generar la documentación final, verificar que el proyecto utilice (o integrar de forma natural si alguno falta) los **23 conceptos obligatorios** de la asignatura:

1. **Fundamentos:** (1) Variables y tipos de datos, (2) Operadores aritméticos/lógicos/comparación, (3) Entrada/salida y conversión de datos, (4) Estructuras condicionales (`if/elif/else`).
2. **Estructuras repetitivas y de datos:** (5) Ciclos `while`, `for` y ciclos anidados, (6) Instrucciones `break` y `continue`, (7) Cadenas de caracteres, (8) Listas, tuplas y diccionarios, (9) Vectores, (10) Ordenamiento y búsqueda de información, (11) Matrices.
3. **Subalgoritmos:** (12) Funciones y procedimientos, (13) Parámetros y valores de retorno, (14) Funciones `lambda`, (15) Variables locales y globales.
4. **Archivos y POO:** (16) Lectura y escritura de archivos, (17) Lectura y escritura de Excel, (18) Clases y objetos, (19) Atributos y métodos, (20) Getters y setters (`@property`), (21) Herencia, (22) Sobrescritura de métodos, (23) Sobrescritura de operadores.

---

## 4. ESPECIFICACIÓN DEL ARCHIVO `DOCUMENTACION_TECNICA.md`
Una vez finalizado y probado el código, crear en la raíz del proyecto el archivo `DOCUMENTACION_TECNICA.md` cumpliendo estrictamente con:

1. **Carácter práctico (NO teórico):** No definir qué es una clase o un ciclo. Indicar exactamente **en qué archivo real, clase, función o método** del proyecto está aplicado cada tema. Si un archivo contiene varios conceptos, listarlos por separado.
2. **Estructura obligatoria:**
   - **Información General:** Nombre del proyecto, Nombre del estudiante, Descripción general, Objetivo, Tecnologías y bibliotecas, Estructura de carpetas/archivos (árbol) e Instrucciones de instalación y ejecución.
   - **Sección en Español:** Tabla con columnas `| Tema | Archivo (ruta) | Función, clase o método | Descripción de su aplicación en el sistema |` cubriendo los **23 temas** listados en la Sección 3.
   - **Documentation in English:** Traducción completa y equivalente (mismas rutas, nombres reales y descripciones detalladas, no solo los títulos) bajo las columnas `| Topic | File (path) | Function, class or method | Description of its application within the system |`.