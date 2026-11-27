"""
Módulo de Integración con Hojas de Cálculo Excel (`openpyxl`) — NEXORA (Guía 11).

Implementa:
- Exportación: Creación de libros `.xlsx`, hojas rotuladas y agregado de filas con `hoja.append([...])`.
- Importación: Lectura con `load_workbook(..., data_only=True)`, parsing validado de celdas y
  construcción de entidades de dominio (`Campana` / `CampanaPremium`) para carga masiva.
- Manejo de excepciones: `FileNotFoundError`, archivos no válidos y celdas con valores erróneos.
"""

import zipfile
from pathlib import Path
from typing import List, Optional, Sequence, Union

try:
    import openpyxl
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils.exceptions import InvalidFileException
except ImportError:
    openpyxl = None
    Alignment = None
    Font = None
    PatternFill = None
    InvalidFileException = Exception

from app.domain.models import Campana, CampanaPremium

RUTA_DEFAULT_EXCEL = Path("catalogo_campanas_nexora.xlsx")

ENCABEZADOS_CAMPANAS = [
    "Código",
    "Título",
    "Nicho",
    "Presupuesto (USD)",
    "Comisión (USD)",
    "Costo Total (USD)",
    "Seguidores Mínimos",
    "Estado",
    "Tipo",
    "Soporte",
]


def exportar_campanas_excel(
    campanas: Sequence[Campana],
    ruta: Union[str, Path] = RUTA_DEFAULT_EXCEL,
    titulo_hoja: str = "Campañas NEXORA",
) -> str:
    """
    Genera un archivo `.xlsx` con datos reales del proyecto.
    Inserta una fila inicial de encabezados descriptivos y luego añade
    las filas de datos utilizando `hoja.append([...])`.
    """
    ruta_obj = Path(ruta)
    if ruta_obj.parent and not ruta_obj.parent.exists():
        ruta_obj.parent.mkdir(parents=True, exist_ok=True)

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = titulo_hoja

    # Fila 1: Encabezados descriptivos
    ws.append(ENCABEZADOS_CAMPANAS)

    # Estilo formal a los encabezados
    header_fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    for col_idx in range(1, len(ENCABEZADOS_CAMPANAS) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    # Filas de datos usando hoja.append([...])
    for c in campanas:
        es_premium = isinstance(c, CampanaPremium)
        tipo_str = "Premium" if es_premium else "Estándar"
        soporte_str = "24/7 VIP" if getattr(c, "soporte_dedicado", False) else "Estándar"

        fila = [
            c.codigo,
            c.titulo,
            c.nicho,
            float(c.presupuesto),
            float(c.calcular_comision()),
            float(c.calcular_costo_total()),
            int(c.min_seguidores),
            c.estado,
            tipo_str,
            soporte_str,
        ]
        ws.append(fila)

    # Ajuste automático del ancho de columnas para legibilidad
    for col in ws.columns:
        max_len = max(len(str(cell.value or "")) for cell in col)
        col_letter = col[0].column_letter
        ws.column_dimensions[col_letter].width = max(max_len + 3, 12)

    wb.save(ruta_obj)
    return str(ruta_obj)


def importar_campanas_excel(
    ruta: Union[str, Path] = RUTA_DEFAULT_EXCEL,
    nombre_hoja: Optional[str] = None,
) -> List[Campana]:
    """
    Lee datos desde un archivo `.xlsx` usando `load_workbook()`.
    Omite la cabecera, valida los registros leídos e instancia directamente
    objetos de dominio `Campana` y `CampanaPremium` para su uso activo en el sistema.
    """
    ruta_obj = Path(ruta)
    if not ruta_obj.exists():
        raise FileNotFoundError(f"El archivo Excel no existe en la ruta: '{ruta_obj}'")

    try:
        wb = openpyxl.load_workbook(ruta_obj, data_only=True)
    except (InvalidFileException, zipfile.BadZipFile) as exc:
        raise ValueError(f"El archivo no es un libro de Excel válido: {exc}") from exc
    except Exception as exc:
        raise IOError(f"Error al abrir el archivo Excel '{ruta_obj}': {exc}") from exc

    ws = wb[nombre_hoja] if (nombre_hoja and nombre_hoja in wb.sheetnames) else wb.active

    campanas: List[Campana] = []

    # Iterar filas omitiendo la primera (encabezados descriptivos)
    for row in ws.iter_rows(min_row=2, values_only=True):
        if not row or not any(row):
            continue  # Fila vacía

        codigo = str(row[0] or "").strip()
        titulo = str(row[1] or "").strip()
        nicho = str(row[2] or "").strip()

        if not codigo or not titulo:
            continue

        try:
            presupuesto = float(row[3] or 100.0)
        except (ValueError, TypeError):
            presupuesto = 100.0

        try:
            min_seguidores = int(row[6] or 5000)
        except (ValueError, TypeError):
            min_seguidores = 5000

        estado = str(row[7] or "Borrador").strip()
        tipo = str(row[8] or "").strip().lower()

        if tipo == "premium":
            campana = CampanaPremium(
                codigo=codigo,
                titulo=titulo,
                nicho=nicho,
                presupuesto=presupuesto,
                min_seguidores=min_seguidores,
                estado=estado,
                soporte_dedicado=True,
            )
        else:
            campana = Campana(
                codigo=codigo,
                titulo=titulo,
                nicho=nicho,
                presupuesto=presupuesto,
                min_seguidores=min_seguidores,
                estado=estado,
            )

        campanas.append(campana)

    wb.close()
    return campanas
