"""
Módulo de Programación Orientada a Objetos (POO) — NEXORA (Guía 11).

Implementa:
- Entidad Base `Campana` con encapsulamiento estricto (@property y @setter con validación).
- Métodos de instancia de negocio (`calcular_comision`, `calcular_costo_total`, `to_dict`, `from_dict`).
- Sobrescritura de operadores dunder: `__str__`, `__eq__`, `__add__`.
- Clase Derivada `CampanaPremium` con herencia (`super().__init__`) y sobrescritura de método (`calcular_comision` reducida al 5%).
"""

from typing import Any, Dict, Optional
from app.domain.nexora_rules import ESTADOS_VALIDOS


class Campana:
    """
    Clase Base que representa una campaña publicitaria en el ecosistema NEXORA.
    Aplica encapsulamiento mediante getters y setters con validación de negocio.
    """

    def __init__(
        self,
        codigo: str,
        titulo: str,
        nicho: str,
        presupuesto: float,
        min_seguidores: int = 5000,
        estado: str = "Borrador",
    ) -> None:
        # Atributos protegidos administrados a través de sus respectivos setters
        self._codigo: str = ""
        self._titulo: str = ""
        self._nicho: str = ""
        self._presupuesto: float = 0.0
        self._min_seguidores: int = 5000
        self._estado: str = "Borrador"

        # Invocación de setters para validación inicial obligatoria
        self.codigo = codigo
        self.titulo = titulo
        self.nicho = nicho
        self.presupuesto = presupuesto
        self.min_seguidores = min_seguidores
        self.estado = estado

    # ---------------------------------------------------------------------------
    # Getters y Setters con validaciones lógicas
    # ---------------------------------------------------------------------------

    @property
    def codigo(self) -> str:
        """Obtiene el código identificador único de la campaña."""
        return self._codigo

    @codigo.setter
    def codigo(self, valor: str) -> None:
        """Asigna y valida que el código no esté vacío."""
        if not valor or not str(valor).strip():
            raise ValueError("El código de campaña es obligatorio y no puede estar vacío.")
        self._codigo = str(valor).strip().upper()

    @property
    def titulo(self) -> str:
        """Obtiene el título descriptivo de la campaña."""
        return self._titulo

    @titulo.setter
    def titulo(self, valor: str) -> None:
        """Asigna y valida que el título sea un texto válido."""
        if not valor or not str(valor).strip():
            raise ValueError("El título de la campaña no puede estar vacío.")
        self._titulo = str(valor).strip()

    @property
    def nicho(self) -> str:
        """Obtiene la categoría temática o nicho de mercado."""
        return self._nicho

    @nicho.setter
    def nicho(self, valor: str) -> None:
        """Asigna y valida que el nicho de mercado no esté vacío."""
        if not valor or not str(valor).strip():
            raise ValueError("El nicho de la campaña no puede estar vacío.")
        self._nicho = str(valor).strip()

    @property
    def presupuesto(self) -> float:
        """Obtiene el presupuesto asignado en USD."""
        return self._presupuesto

    @presupuesto.setter
    def presupuesto(self, valor: float) -> None:
        """
        Valida que el presupuesto sea un valor numérico >= $100.0 USD
        según la regla estricta de las Guías 02–03 y 11.
        """
        try:
            monto = float(valor)
        except (TypeError, ValueError):
            raise ValueError("El presupuesto debe ser un valor numérico válido.")

        if monto < 100.0:
            raise ValueError(
                f"Presupuesto inválido (${monto:.2f} USD). "
                "El presupuesto mínimo de una campaña en NEXORA debe ser >= $100.0 USD."
            )
        self._presupuesto = round(monto, 2)

    @property
    def min_seguidores(self) -> int:
        """Obtiene el requisito mínimo de seguidores para postularse."""
        return self._min_seguidores

    @min_seguidores.setter
    def min_seguidores(self, valor: int) -> None:
        """Valida que los seguidores mínimos sean un entero >= 5,000."""
        try:
            seguidores = int(valor)
        except (TypeError, ValueError):
            raise ValueError("Los seguidores mínimos deben ser un número entero.")

        if seguidores < 5000:
            raise ValueError(
                f"Seguidores mínimos inválidos ({seguidores}). "
                "El umbral mínimo de creadores en NEXORA debe ser >= 5,000 seguidores."
            )
        self._min_seguidores = seguidores

    @property
    def estado(self) -> str:
        """Obtiene el estado actual del ciclo de vida de la campaña."""
        return self._estado

    @estado.setter
    def estado(self, valor: str) -> None:
        """Valida que el estado pertenezca a la tupla inmutable ESTADOS_VALIDOS."""
        if not valor:
            raise ValueError("El estado de la campaña no puede estar vacío.")
        estado_limpio = str(valor).strip().capitalize()
        if estado_limpio not in ESTADOS_VALIDOS:
            raise ValueError(
                f"Estado '{valor}' inválido. "
                f"Los estados permitidos son: {ESTADOS_VALIDOS}"
            )
        self._estado = estado_limpio

    # ---------------------------------------------------------------------------
    # Métodos de Instancia y de Negocio
    # ---------------------------------------------------------------------------

    def calcular_comision(self) -> float:
        """
        Calcula la comisión estándar de plataforma NEXORA (10% del presupuesto).
        """
        return round(self._presupuesto * 0.10, 2)

    def calcular_costo_total(self) -> float:
        """
        Calcula el costo total para la marca (Presupuesto + Comisión).
        """
        return round(self._presupuesto + self.calcular_comision(), 2)

    def to_dict(self) -> Dict[str, Any]:
        """Convierte la entidad a un diccionario serializable para la API/CLI."""
        return {
            "codigo": self.codigo,
            "titulo": self.titulo,
            "nicho": self.nicho,
            "presupuesto": self.presupuesto,
            "min_seguidores": self.min_seguidores,
            "estado": self.estado,
            "comision": self.calcular_comision(),
            "costo_total": self.calcular_costo_total(),
            "tipo": "Estandar",
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Campana":
        """Instancia un objeto `Campana` a partir de un diccionario."""
        return cls(
            codigo=str(data.get("codigo", "")),
            titulo=str(data.get("titulo", "")),
            nicho=str(data.get("nicho", "")),
            presupuesto=float(data.get("presupuesto", 100.0)),
            min_seguidores=int(data.get("min_seguidores", 5000)),
            estado=str(data.get("estado", "Borrador")),
        )

    # ---------------------------------------------------------------------------
    # Sobrescritura de Operadores Especiales (Dunder Methods)
    # ---------------------------------------------------------------------------

    def __str__(self) -> str:
        """Representación textual legible para consola y reportes."""
        return (
            f"[{self.codigo}] {self.titulo} | Nicho: {self.nicho} | "
            f"Presupuesto: ${self.presupuesto:.2f} USD | Estado: {self.estado}"
        )

    def __repr__(self) -> str:
        """Representación formal técnica del objeto."""
        return (
            f"Campana(codigo='{self.codigo}', titulo='{self.titulo}', "
            f"presupuesto={self.presupuesto}, estado='{self.estado}')"
        )

    def __eq__(self, otro: object) -> bool:
        """
        Sobrescritura de igualdad (==): Dos campañas son equivalentes
        si comparten el mismo código único identificador.
        """
        if not isinstance(otro, Campana):
            return False
        return self.codigo.upper() == otro.codigo.upper()

    def __add__(self, otro: "Campana") -> "Campana":
        """
        Sobrescritura de suma (+): Permite fusionar dos campañas sumando
        sus presupuestos y consolidando sus títulos y códigos.
        """
        if not isinstance(otro, Campana):
            return NotImplemented

        nuevo_codigo = f"{self.codigo}+{otro.codigo}"
        nuevo_titulo = f"{self.titulo} & {otro.titulo}"
        nuevo_nicho = self.nicho if self.nicho.lower() == otro.nicho.lower() else f"{self.nicho}/{otro.nicho}"
        nuevo_presupuesto = round(self.presupuesto + otro.presupuesto, 2)
        nuevo_min_seg = max(self.min_seguidores, otro.min_seguidores)

        return Campana(
            codigo=nuevo_codigo,
            titulo=nuevo_titulo,
            nicho=nuevo_nicho,
            presupuesto=nuevo_presupuesto,
            min_seguidores=nuevo_min_seg,
            estado="Borrador",
        )


class CampanaPremium(Campana):
    """
    Clase Derivada que especializa `Campana` para marcas y creadores VIP.
    Aplica herencia, reutiliza atributos con `super().__init__` y sobrescribe
    el método `calcular_comision` reduciendo la comisión al 5%.
    """

    def __init__(
        self,
        codigo: str,
        titulo: str,
        nicho: str,
        presupuesto: float,
        min_seguidores: int = 10000,
        estado: str = "Borrador",
        soporte_dedicado: bool = True,
        prioridad_marketplace: int = 1,
    ) -> None:
        super().__init__(
            codigo=codigo,
            titulo=titulo,
            nicho=nicho,
            presupuesto=presupuesto,
            min_seguidores=min_seguidores,
            estado=estado,
        )
        self.soporte_dedicado: bool = bool(soporte_dedicado)
        self.prioridad_marketplace: int = int(prioridad_marketplace)

    def calcular_comision(self) -> float:
        """
        Sobrescritura de método: Aplica comisión preferencial corporativa
        del 5% (en lugar del 10% estándar de la clase base).
        """
        return round(self._presupuesto * 0.05, 2)

    def to_dict(self) -> Dict[str, Any]:
        """Sobrescribe to_dict() para incluir metadatos del nivel Premium."""
        datos = super().to_dict()
        datos.update({
            "tipo": "Premium",
            "soporte_dedicado": self.soporte_dedicado,
            "prioridad_marketplace": self.prioridad_marketplace,
        })
        return datos

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "CampanaPremium":
        """Instancia un objeto `CampanaPremium` a partir de un diccionario."""
        return cls(
            codigo=str(data.get("codigo", "")),
            titulo=str(data.get("titulo", "")),
            nicho=str(data.get("nicho", "")),
            presupuesto=float(data.get("presupuesto", 100.0)),
            min_seguidores=int(data.get("min_seguidores", 10000)),
            estado=str(data.get("estado", "Borrador")),
            soporte_dedicado=bool(data.get("soporte_dedicado", True)),
            prioridad_marketplace=int(data.get("prioridad_marketplace", 1)),
        )

    def __str__(self) -> str:
        """Sobrescritura de __str__ para mostrar insignia corporativa Premium."""
        soporte_str = "24/7 VIP" if self.soporte_dedicado else "Estándar"
        return f"[⭐ PREMIUM] {super().__str__()} | Soporte: {soporte_str}"
