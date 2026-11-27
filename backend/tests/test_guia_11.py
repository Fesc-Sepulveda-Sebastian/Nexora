"""
Pruebas de verificación de la Guía 11: Programación Orientada a Objetos (POO).
Valida:
- Instanciación de Clase Base `Campana` y Clase Derivada `CampanaPremium`.
- Encapsulamiento: getters y setters con @property.
- Validaciones con ValueError (presupuesto < 100, estado inválido, seguidores < 5000, código vacío).
- Métodos de instancia (`calcular_comision`, `calcular_costo_total`, `to_dict`, `from_dict`).
- Herencia y sobrescritura de método: `CampanaPremium` cobra 5% de comisión en lugar del 10%.
- Sobrescritura de operadores dunder: `__str__`, `__eq__`, `__add__`.
"""

from pathlib import Path
import pytest
from app.domain.models import Campana, CampanaPremium


def test_campana_base_instantiation_and_properties():
    campana = Campana(
        codigo="CMP100",
        titulo="Lanzamiento Smartphone Z",
        nicho="Tecnología",
        presupuesto=1500.0,
        min_seguidores=8000,
        estado="Activa",
    )
    assert campana.codigo == "CMP100"
    assert campana.titulo == "Lanzamiento Smartphone Z"
    assert campana.nicho == "Tecnología"
    assert campana.presupuesto == 1500.0
    assert campana.min_seguidores == 8000
    assert campana.estado == "Activa"

    # Métodos de negocio de la clase base (10% comisión)
    assert campana.calcular_comision() == 150.0
    assert campana.calcular_costo_total() == 1650.0


def test_campana_setters_validation_errors():
    campana = Campana("CMP01", "Campaña Test", "Moda", 500.0, 5000, "Borrador")

    # Validación de presupuesto mínimo >= $100 USD
    with pytest.raises(ValueError, match="El presupuesto mínimo de una campaña"):
        campana.presupuesto = 99.99

    with pytest.raises(ValueError, match="El presupuesto mínimo de una campaña"):
        campana.presupuesto = -50.0

    # Validación de estado contra tupla inmutable ESTADOS_VALIDOS
    with pytest.raises(ValueError, match="Estado 'Invalido' inválido"):
        campana.estado = "Invalido"

    # Validación de seguidores mínimos >= 5000
    with pytest.raises(ValueError, match="El umbral mínimo de creadores"):
        campana.min_seguidores = 4999

    # Validación de código y campos vacíos
    with pytest.raises(ValueError, match="El código de campaña es obligatorio"):
        campana.codigo = ""

    with pytest.raises(ValueError, match="El título de la campaña no puede estar vacío"):
        campana.titulo = "   "


def test_campana_dunder_operators():
    c1 = Campana("CMP01", "Campaña A", "Gamer", 200.0, 5000, "Activa")
    c2 = Campana("cmp01", "Campaña A Duplicada", "Gamer", 300.0, 6000, "Borrador")
    c3 = Campana("CMP02", "Campaña B", "Gamer", 400.0, 5000, "Activa")

    # Sobrescritura de __eq__ (compara código unívoco insensible a mayúsculas)
    assert c1 == c2
    assert c1 != c3

    # Sobrescritura de __str__
    str_c1 = str(c1)
    assert "[CMP01]" in str_c1
    assert "Campaña A" in str_c1
    assert "$200.00 USD" in str_c1

    # Sobrescritura de __add__ (fusión y consolidación presupuestal)
    fusion = c1 + c3
    assert isinstance(fusion, Campana)
    assert fusion.codigo == "CMP01+CMP02"
    assert fusion.presupuesto == 600.0
    assert fusion.nicho == "Gamer"
    assert "Campaña A & Campaña B" in fusion.titulo


def test_campana_premium_inheritance_and_method_override():
    base = Campana("CMP_BASE", "Base Test", "Belleza", 1000.0, 5000, "Activa")
    premium = CampanaPremium(
        "CMP_VIP",
        "VIP Campaña Exclusiva",
        "Belleza",
        1000.0,
        min_seguidores=15000,
        estado="Activa",
        soporte_dedicado=True,
    )

    # Subclase
    assert isinstance(premium, Campana)
    assert isinstance(premium, CampanaPremium)

    # Polimorfismo / Sobrescritura de método:
    # Base = 10% comisión -> 100.0 USD
    # Premium = 5% comisión -> 50.0 USD
    assert base.calcular_comision() == 100.0
    assert premium.calcular_comision() == 50.0

    # Costo total refleja polimórficamente la comisión reducida
    assert base.calcular_costo_total() == 1100.0
    assert premium.calcular_costo_total() == 1050.0

    # Sobrescritura de __str__
    assert "[⭐ PREMIUM]" in str(premium)
    assert "24/7 VIP" in str(premium)


def test_campana_serialization_to_dict_and_from_dict():
    premium = CampanaPremium(
        "CMP_SER",
        "Campaña Serializada",
        "Tecnología",
        2500.0,
        min_seguidores=20000,
        estado="Pausada",
    )
    data = premium.to_dict()
    assert data["codigo"] == "CMP_SER"
    assert data["tipo"] == "Premium"
    assert data["comision"] == 125.0
    assert data["costo_total"] == 2625.0

    recuperada = CampanaPremium.from_dict(data)
    assert isinstance(recuperada, CampanaPremium)
    assert recuperada.codigo == "CMP_SER"
    assert recuperada.presupuesto == 2500.0
    assert recuperada.calcular_comision() == 125.0


def test_persistencia_guardar_y_cargar_campanas(tmp_path):
    from app.domain.persistencia import guardar_campanas_archivo, cargar_campanas_archivo

    archivo_prueba = tmp_path / "catalogo_test.json"
    c1 = Campana("CMP01", "Gamer Pro", "Gaming", 1200.0, 5000, "Activa")
    c2 = CampanaPremium("CMP02", "Moda VIP", "Moda", 3000.0, 15000, "Activa", soporte_dedicado=True)

    # 1. Guardar con with open(..., encoding="utf-8")
    guardados = guardar_campanas_archivo([c1, c2], archivo_prueba)
    assert guardados == 2
    assert archivo_prueba.exists()

    # 2. Cargar y verificar integridad y polimorfismo
    cargadas = cargar_campanas_archivo(archivo_prueba)
    assert len(cargadas) == 2

    assert isinstance(cargadas[0], Campana)
    assert not isinstance(cargadas[0], CampanaPremium)
    assert cargadas[0].codigo == "CMP01"
    assert cargadas[0].calcular_comision() == 120.0

    assert isinstance(cargadas[1], CampanaPremium)
    assert cargadas[1].codigo == "CMP02"
    assert cargadas[1].calcular_comision() == 150.0  # 5% preferencial
    assert cargadas[1].soporte_dedicado is True


def test_persistencia_archivo_inexistente_filenotfounderror(tmp_path):
    from app.domain.persistencia import cargar_campanas_archivo

    archivo_inexistente = tmp_path / "no_existe_archivo.json"
    # Debe capturar FileNotFoundError y retornar lista vacía sin romper el flujo
    resultado = cargar_campanas_archivo(archivo_inexistente)
    assert resultado == []


def test_persistencia_archivo_vacio(tmp_path):
    from app.domain.persistencia import cargar_campanas_archivo

    archivo_vacio = tmp_path / "vacio.json"
    archivo_vacio.write_text("   ", encoding="utf-8")
    resultado = cargar_campanas_archivo(archivo_vacio)
    assert resultado == []


def test_persistencia_archivo_corrupto(tmp_path):
    from app.domain.persistencia import cargar_campanas_archivo

    archivo_corrupto = tmp_path / "corrupto.json"
    archivo_corrupto.write_text("{ esto no es json valido", encoding="utf-8")

    with pytest.raises(ValueError, match="Error de formato al leer archivo plano"):
        cargar_campanas_archivo(archivo_corrupto)


def test_persistencia_lineas_texto_plano(tmp_path):
    from app.domain.persistencia import guardar_lineas_texto, leer_lineas_texto

    archivo_log = tmp_path / "logs" / "auditoria.txt"
    lineas = [
        "LOG_01: Inicio de sesión usuario demo",
        "LOG_02: Campaña CMP01 publicada con éxito",
        "LOG_03: Comisión calculada correctamente",
    ]
    escritas = guardar_lineas_texto(lineas, archivo_log)
    assert escritas == 3
    assert archivo_log.exists()

    leidas = leer_lineas_texto(archivo_log)
    assert leidas == lineas

    # Archivo de texto inexistente
    assert leer_lineas_texto(tmp_path / "inexistente.txt") == []


def test_excel_exportar_e_importar_campanas(tmp_path):
    from app.domain.excel_manager import exportar_campanas_excel, importar_campanas_excel

    archivo_xlsx = tmp_path / "reporte_campanas.xlsx"
    c1 = Campana("CMP_EX01", "Campaña Excel Alfa", "Tecnología", 1500.0, 6000, "Activa")
    c2 = CampanaPremium("CMP_EX02", "Campaña Excel Beta VIP", "Moda", 3500.0, 12000, "Activa")

    # 1. Exportar a .xlsx con hoja.append y encabezados
    ruta_generada = exportar_campanas_excel([c1, c2], archivo_xlsx)
    assert Path(ruta_generada).exists()
    assert Path(ruta_generada).stat().st_size > 0

    # 2. Importar con load_workbook y reconstrucción activa
    importadas = importar_campanas_excel(ruta_generada)
    assert len(importadas) == 2

    # Verificar primera campaña (Estándar)
    assert isinstance(importadas[0], Campana)
    assert not isinstance(importadas[0], CampanaPremium)
    assert importadas[0].codigo == "CMP_EX01"
    assert importadas[0].titulo == "Campaña Excel Alfa"
    assert importadas[0].presupuesto == 1500.0
    assert importadas[0].calcular_comision() == 150.0  # 10% estándar

    # Verificar segunda campaña (Premium)
    assert isinstance(importadas[1], CampanaPremium)
    assert importadas[1].codigo == "CMP_EX02"
    assert importadas[1].titulo == "Campaña Excel Beta VIP"
    assert importadas[1].presupuesto == 3500.0
    assert importadas[1].calcular_comision() == 175.0  # 5% preferencial


def test_excel_importar_archivo_inexistente_filenotfounderror(tmp_path):
    from app.domain.excel_manager import importar_campanas_excel

    archivo_no_existe = tmp_path / "no_existe.xlsx"
    with pytest.raises(FileNotFoundError, match="El archivo Excel no existe"):
        importar_campanas_excel(archivo_no_existe)


def test_excel_importar_archivo_invalido(tmp_path):
    from app.domain.excel_manager import importar_campanas_excel

    archivo_falso = tmp_path / "falso.xlsx"
    archivo_falso.write_text("este contenido no es un zip/xlsx", encoding="utf-8")

    with pytest.raises(ValueError, match="El archivo no es un libro de Excel válido"):
        importar_campanas_excel(archivo_falso)


def test_programa_nexora_unified_entrypoint():
    import programa_NEXORA

    for symbol in programa_NEXORA.__all__:
        assert hasattr(programa_NEXORA, symbol), f"Símbolo faltante en programa_NEXORA: {symbol}"


def test_guias_cli_guia_11_menu_and_actions(tmp_path, capsys):
    from app.guias_cli import iniciar_programa

    ruta_excel = str(tmp_path / "cli_catalogo.xlsx")
    ruta_json = str(tmp_path / "cli_catalogo.json")

    # Secuencia de entradas:
    # 8 -> exportar Excel (ruta_excel)
    # 9 -> importar Excel (ruta_excel)
    # 10 -> 'g' (guardar plano), ruta_json
    # 10 -> 'c' (cargar plano), ruta_json
    # 11 -> demostración POO
    # 0 -> salir
    respuestas = [
        "8", ruta_excel,
        "9", ruta_excel,
        "10", "g", ruta_json,
        "10", "c", ruta_json,
        "11",
        "0",
    ]
    respuestas_iter = iter(respuestas)

    def mock_input(prompt: str = "") -> str:
        try:
            return next(respuestas_iter)
        except StopIteration:
            return "0"

    iniciar_programa(input_fn=mock_input)

    captured = capsys.readouterr().out
    assert "Catálogo exportado exitosamente a Excel" in captured
    assert "Importación finalizada" in captured
    assert "Se persistieron" in captured
    assert "Se cargaron exitosamente" in captured
    assert "DEMOSTRACIÓN DE PROGRAMACIÓN ORIENTADA A OBJETOS" in captured
    assert "Saliendo del sistema NEXORA..." in captured



