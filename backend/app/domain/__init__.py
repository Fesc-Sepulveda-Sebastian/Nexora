"""Dominio puro e inmutable de reglas de negocio, entidades POO, persistencia y Excel NEXORA (Guías 01–11)."""

try:
    from app.domain.excel_manager import exportar_campanas_excel, importar_campanas_excel
except Exception:
    exportar_campanas_excel = None
    importar_campanas_excel = None
from app.domain.models import Campana, CampanaPremium
from app.domain.persistencia import (
    cargar_campanas_archivo,
    guardar_campanas_archivo,
    guardar_lineas_texto,
    leer_lineas_texto,
)

__all__ = [
    "Campana",
    "CampanaPremium",
    "guardar_campanas_archivo",
    "cargar_campanas_archivo",
    "guardar_lineas_texto",
    "leer_lineas_texto",
    "exportar_campanas_excel",
    "importar_campanas_excel",
]
