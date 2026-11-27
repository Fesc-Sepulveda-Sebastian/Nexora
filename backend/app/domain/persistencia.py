"""
Módulo de Persistencia en Archivos Planos — NEXORA (Guía 11).

Implementa:
- Almacenamiento permanente mediante `with open(..., encoding="utf-8")`.
- Recuperación de datos serializados (JSON y TXT).
- Control de excepciones exhaustivo: `FileNotFoundError`, archivos vacíos y errores de decodificación.
- Reconstrucción polimórfica de objetos de dominio `Campana` y `CampanaPremium`.
"""

import json
import os
from pathlib import Path
from typing import List, Sequence, Union

from app.domain.models import Campana, CampanaPremium

RUTA_DEFAULT_CAMPANAS = Path("data_nexora_campanas.json")


def guardar_campanas_archivo(
    campanas: Sequence[Campana],
    ruta: Union[str, Path] = RUTA_DEFAULT_CAMPANAS,
) -> int:
    """
    Persiste una secuencia de instancias `Campana` o `CampanaPremium` en un archivo
    usando el administrador de contexto `with open(..., encoding="utf-8")`.

    Retorna la cantidad de registros guardados.
    """
    ruta_obj = Path(ruta)
    if ruta_obj.parent and not ruta_obj.parent.exists():
        ruta_obj.parent.mkdir(parents=True, exist_ok=True)

    datos = [c.to_dict() for c in campanas]

    with open(ruta_obj, mode="w", encoding="utf-8") as archivo:
        json.dump(datos, archivo, ensure_ascii=False, indent=2)

    return len(datos)


def cargar_campanas_archivo(
    ruta: Union[str, Path] = RUTA_DEFAULT_CAMPANAS,
) -> List[Campana]:
    """
    Lee información previamente almacenada desde un archivo plano y la carga en memoria.
    Maneja excepciones explícitamente:
    - `FileNotFoundError`: Retorna lista vacía si el archivo no existe aún.
    - Archivo vacío: Retorna lista vacía sin arrojar fallo inesperado.
    - `json.JSONDecodeError`: Controla datos corruptos informando el error de lectura.
    """
    ruta_obj = Path(ruta)

    try:
        with open(ruta_obj, mode="r", encoding="utf-8") as archivo:
            contenido = archivo.read().strip()
            if not contenido:
                return []
            datos = json.loads(contenido)
    except FileNotFoundError:
        # Manejo de archivo inexistente: retorno seguro de lista vacía
        return []
    except json.JSONDecodeError as exc:
        raise ValueError(f"Error de formato al leer archivo plano '{ruta_obj}': {exc}") from exc
    except OSError as exc:
        raise IOError(f"Error de E/S al acceder al archivo plano '{ruta_obj}': {exc}") from exc

    if not isinstance(datos, list):
        raise ValueError("El archivo plano no contiene una lista de campañas válida.")

    campanas_cargadas: List[Campana] = []
    for item in datos:
        if not isinstance(item, dict):
            continue
        tipo = item.get("tipo", "Estandar")
        if tipo == "Premium":
            campana = CampanaPremium.from_dict(item)
        else:
            campana = Campana.from_dict(item)
        campanas_cargadas.append(campana)

    return campanas_cargadas


def guardar_lineas_texto(
    lineas: Sequence[str],
    ruta: Union[str, Path],
) -> int:
    """
    Guarda líneas de texto plano (ej. logs, auditorías o reportes tabulados)
    usando `with open(..., "w", encoding="utf-8")`.
    """
    ruta_obj = Path(ruta)
    if ruta_obj.parent and not ruta_obj.parent.exists():
        ruta_obj.parent.mkdir(parents=True, exist_ok=True)

    with open(ruta_obj, mode="w", encoding="utf-8") as archivo:
        for linea in lineas:
            archivo.write(f"{linea}\n")

    return len(lineas)


def leer_lineas_texto(
    ruta: Union[str, Path],
) -> List[str]:
    """
    Lee líneas de un archivo de texto plano con `try/except FileNotFoundError`.
    """
    ruta_obj = Path(ruta)
    try:
        with open(ruta_obj, mode="r", encoding="utf-8") as archivo:
            return [linea.rstrip("\r\n") for linea in archivo]
    except FileNotFoundError:
        return []
