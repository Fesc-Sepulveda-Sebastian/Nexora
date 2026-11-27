"""
Punto de entrada unificado de las Guías de Aprendizaje (Guías 05 a 11).
Expone las funciones requeridas del prototipo, entidades POO, persistencia y delega en `app.guias_cli`.
"""

from app.domain.excel_manager import (
    exportar_campanas_excel,
    importar_campanas_excel,
)
from app.domain.models import (
    Campana,
    CampanaPremium,
)
from app.domain.nexora_rules import (
    calcular_comision_nexora,
    calcular_costo_total_campana,
    calcular_engagement_rate,
    calcular_valor_colaboracion,
    clasificar_creador_y_tarifa,
    ordenar_campanas,
    registrar_creador,
)
from app.domain.persistencia import (
    cargar_campanas_archivo,
    guardar_campanas_archivo,
)
from app.guias_cli import (
    buscar_indice_por_codigo,
    iniciar_programa,
    mostrar_catalogo_completo,
    mostrar_ficha_campana,
    mostrar_menu,
    ordenar_campanas_por_presupuesto,
    registrar_campana,
    registrar_matriz_rendimiento,
)

__all__ = [
    # Funciones Guías 01–05
    "buscar_indice_por_codigo",
    "registrar_creador",
    "calcular_valor_colaboracion",
    "clasificar_creador_y_tarifa",
    # Procedimientos e interfaz Guías 06–10
    "registrar_matriz_rendimiento",
    "mostrar_ficha_campana",
    "mostrar_catalogo_completo",
    "registrar_campana",
    "ordenar_campanas",
    "ordenar_campanas_por_presupuesto",
    "calcular_comision_nexora",
    "calcular_costo_total_campana",
    "calcular_engagement_rate",
    "mostrar_menu",
    "iniciar_programa",
    # Entidades y funcionalidades Guía 11 (POO, Excel, Archivos Planos)
    "Campana",
    "CampanaPremium",
    "guardar_campanas_archivo",
    "cargar_campanas_archivo",
    "exportar_campanas_excel",
    "importar_campanas_excel",
]

if __name__ == "__main__":
    iniciar_programa()
