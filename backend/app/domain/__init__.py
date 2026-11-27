"""Dominio puro e inmutable de reglas de negocio, entidades POO y persistencia NEXORA (Guías 01–11)."""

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
]
