"""Crea la plantilla de estilos (reference doc) que pandoc usa para el DOCX.

Parte de la plantilla por defecto de pandoc y le cambia estilos, tamaño de
página, márgenes, encabezado y pie de página. Solo usa la biblioteca estándar.

Uso: python plantilla.py <salida.docx>
"""

from __future__ import annotations

import re
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

# Paleta y tipografía
AZUL = "1F3864"
ACENTO = "2E74B5"
TEXTO = "262626"
GRIS = "595959"
GRIS_SUAVE = "404040"
REJILLA = "BFC9D9"
BANDA = "F4F6FA"
FONDO_CODIGO = "F5F7FA"
BORDE_CODIGO = "D0D7E2"
FUENTE = "Calibri"
MONO = "Consolas"

# Carta (Letter) con márgenes de 2,5 cm. Todo en twips (1/1440 de pulgada).
ANCHO_PAGINA, ALTO_PAGINA, MARGEN = 12240, 15840, 1418
ANCHO_TEXTO = ANCHO_PAGINA - 2 * MARGEN

ENCABEZADO_IZQ = "Taller de tipos de prueba · PagosYa"
ENCABEZADO_DER = "Pruebas y Gestión de la Configuración"

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
REL_HEADER = (
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships/header"
)
REL_FOOTER = (
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer"
)
CT_HEADER = "application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"
CT_FOOTER = "application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"


def fuentes(nombre: str) -> str:
    return f'<w:rFonts w:ascii="{nombre}" w:hAnsi="{nombre}" w:eastAsia="{nombre}" w:cs="{nombre}"/>'


def estilo_parrafo(
    id_: str,
    nombre: str,
    *,
    base: str | None = "Normal",
    siguiente: str | None = None,
    ppr: str = "",
    rpr: str = "",
    personalizado: bool = True,
    extra: str = "",
) -> str:
    atributo = ' w:customStyle="1"' if personalizado else ""
    partes = [
        f'<w:style w:type="paragraph"{atributo} w:styleId="{id_}">',
        f'<w:name w:val="{nombre}"/>',
    ]
    if base:
        partes.append(f'<w:basedOn w:val="{base}"/>')
    if siguiente:
        partes.append(f'<w:next w:val="{siguiente}"/>')
    partes.append(extra or "<w:qFormat/>")
    if ppr:
        partes.append(f"<w:pPr>{ppr}</w:pPr>")
    if rpr:
        partes.append(f"<w:rPr>{rpr}</w:rPr>")
    partes.append("</w:style>")
    return "".join(partes)


def estilo_caracter(id_: str, nombre: str, rpr: str) -> str:
    return (
        f'<w:style w:type="character" w:customStyle="1" w:styleId="{id_}">'
        f'<w:name w:val="{nombre}"/><w:basedOn w:val="DefaultParagraphFont"/>'
        f"<w:rPr>{rpr}</w:rPr></w:style>"
    )


def borde_inferior(color: str, grosor: int = 8, espacio: int = 4) -> str:
    return f'<w:pBdr><w:bottom w:val="single" w:sz="{grosor}" w:space="{espacio}" w:color="{color}"/></w:pBdr>'


def espaciado(antes: int = 0, despues: int = 0, linea: int | None = None) -> str:
    linea_xml = f' w:line="{linea}" w:lineRule="auto"' if linea else ""
    return f'<w:spacing w:before="{antes}" w:after="{despues}"{linea_xml}/>'


def color(c: str) -> str:
    return f'<w:color w:val="{c}"/>'


def tam(medios_puntos: int) -> str:
    return f'<w:sz w:val="{medios_puntos}"/><w:szCs w:val="{medios_puntos}"/>'


TAB_DERECHA = (
    f'<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="{ANCHO_TEXTO}"/></w:tabs>'
)

ESTILOS = [
    # Texto base: el color va en docDefaults para que la tabla pueda poner blanco su encabezado.
    estilo_parrafo(
        "Normal", "Normal", base=None, personalizado=False, extra="<w:qFormat/>"
    ).replace("<w:style ", '<w:style w:default="1" ', 1),
    estilo_parrafo(
        "BodyText",
        "Body Text",
        personalizado=False,
        ppr=espaciado(0, 140, 276) + '<w:jc w:val="both"/>',
    ),
    estilo_parrafo(
        "FirstParagraph", "First Paragraph", base="BodyText", siguiente="BodyText"
    ),
    # Párrafo que presenta un bloque de código: no se separa de él.
    estilo_parrafo("TextoPrevio", "Texto Previo", base="BodyText", ppr="<w:keepNext/>"),
    estilo_parrafo("Compact", "Compact", base="BodyText", ppr=espaciado(0, 60, 264)),
    estilo_parrafo(
        "Heading1",
        "heading 1",
        siguiente="BodyText",
        personalizado=False,
        ppr="<w:keepNext/><w:keepLines/><w:pageBreakBefore/>"
        + borde_inferior(ACENTO, 8, 6)
        + espaciado(0, 280)
        + '<w:outlineLvl w:val="0"/>',
        rpr="<w:b/><w:bCs/>" + color(AZUL) + tam(36),
    ),
    estilo_parrafo(
        "Heading2",
        "heading 2",
        siguiente="BodyText",
        personalizado=False,
        ppr="<w:keepNext/><w:keepLines/>"
        + espaciado(360, 140)
        + '<w:outlineLvl w:val="1"/>',
        rpr="<w:b/><w:bCs/>" + color(AZUL) + tam(28),
    ),
    estilo_parrafo(
        "Heading3",
        "heading 3",
        siguiente="BodyText",
        personalizado=False,
        ppr="<w:keepNext/><w:keepLines/>"
        + espaciado(240, 100)
        + '<w:outlineLvl w:val="2"/>',
        rpr="<w:b/><w:bCs/>" + color(ACENTO) + tam(24),
    ),
    estilo_parrafo(
        "Heading4",
        "heading 4",
        siguiente="BodyText",
        personalizado=False,
        ppr="<w:keepNext/><w:keepLines/>"
        + espaciado(200, 80)
        + '<w:outlineLvl w:val="3"/>',
        rpr="<w:b/><w:bCs/><w:i/>" + color(AZUL) + tam(22),
    ),
    estilo_parrafo(
        "BlockText",
        "Block Text",
        base="BodyText",
        personalizado=False,
        ppr=f'<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="{ACENTO}"/></w:pBdr>'
        '<w:shd w:val="clear" w:color="auto" w:fill="F3F6FB"/>'
        + espaciado(120, 200, 264)
        + '<w:ind w:left="284" w:right="284"/>',
        rpr="<w:i/><w:iCs/>" + color(GRIS_SUAVE),
    ),
    estilo_parrafo(
        "TableCaption",
        "Table Caption",
        ppr="<w:keepNext/>" + espaciado(280, 100),
        rpr=color(GRIS_SUAVE) + tam(19),
    ),
    estilo_parrafo(
        "ImageCaption",
        "Image Caption",
        ppr=espaciado(80, 300) + '<w:jc w:val="center"/>',
        rpr=color(GRIS_SUAVE) + tam(19),
    ),
    estilo_parrafo(
        "CaptionedFigure",
        "Captioned Figure",
        ppr="<w:keepNext/>" + espaciado(240, 0) + '<w:jc w:val="center"/>',
    ),
    estilo_parrafo("Figure", "Figure", ppr='<w:jc w:val="center"/>'),
    estilo_parrafo(
        "SourceCode",
        "Source Code",
        ppr=f'<w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="{BORDE_CODIGO}"/>'
        f'<w:left w:val="single" w:sz="4" w:space="4" w:color="{BORDE_CODIGO}"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="4" w:color="{BORDE_CODIGO}"/>'
        f'<w:right w:val="single" w:sz="4" w:space="4" w:color="{BORDE_CODIGO}"/></w:pBdr>'
        f'<w:shd w:val="clear" w:color="auto" w:fill="{FONDO_CODIGO}"/>'
        '<w:keepLines/><w:wordWrap w:val="off"/>'
        + espaciado(160, 240, 240)
        + '<w:ind w:left="113" w:right="113"/>',
        rpr=fuentes(MONO) + tam(17),
    ),
    estilo_parrafo(
        "TOCHeading",
        "TOC Heading",
        siguiente="Normal",
        personalizado=False,
        ppr="<w:keepNext/><w:pageBreakBefore/>"
        + borde_inferior(ACENTO, 8, 6)
        + espaciado(0, 280)
        + '<w:outlineLvl w:val="9"/>',
        rpr="<w:b/><w:bCs/>" + color(AZUL) + tam(36),
    ),
    estilo_parrafo(
        "TOC1",
        "toc 1",
        siguiente="Normal",
        personalizado=False,
        extra='<w:uiPriority w:val="39"/><w:unhideWhenUsed/>',
        ppr=TAB_DERECHA + espaciado(110, 20, 240),
        rpr="<w:b/><w:bCs/>" + color(AZUL) + tam(22),
    ),
    estilo_parrafo(
        "TOC2",
        "toc 2",
        siguiente="Normal",
        personalizado=False,
        extra='<w:uiPriority w:val="39"/><w:unhideWhenUsed/>',
        ppr=TAB_DERECHA + espaciado(0, 0, 240) + '<w:ind w:left="284"/>',
        rpr=tam(20),
    ),
    estilo_parrafo(
        "Header",
        "header",
        personalizado=False,
        extra='<w:uiPriority w:val="99"/><w:unhideWhenUsed/>',
        ppr=f'<w:tabs><w:tab w:val="center" w:pos="{ANCHO_TEXTO // 2}"/><w:tab w:val="right" w:pos="{ANCHO_TEXTO}"/></w:tabs>'
        + espaciado(0, 0),
        rpr=color("7F7F7F") + tam(17),
    ),
    estilo_parrafo(
        "Footer",
        "footer",
        personalizado=False,
        extra='<w:uiPriority w:val="99"/><w:unhideWhenUsed/>',
        ppr=espaciado(0, 0) + '<w:jc w:val="center"/>',
        rpr=color("7F7F7F") + tam(17),
    ),
    # Texto de las celdas de tabla (el posproceso cambia Compact por este estilo dentro de las tablas).
    estilo_parrafo(
        "TablaTexto",
        "Tabla Texto",
        ppr=espaciado(20, 20, 252) + '<w:jc w:val="left"/>',
        rpr=tam(18),
    ),
    # Párrafo vacío que el posproceso pone después de cada tabla para separarla del texto.
    estilo_parrafo(
        "TablaEspacio",
        "Tabla Espacio",
        ppr='<w:spacing w:before="0" w:after="0" w:line="160" w:lineRule="exact"/>',
        rpr=tam(8),
    ),
    # Portada
    estilo_parrafo(
        "PortadaInstitucion",
        "Portada Institucion",
        ppr=espaciado(0, 60) + '<w:jc w:val="center"/>',
        rpr='<w:b/><w:caps/><w:spacing w:val="20"/>' + color(AZUL) + tam(22),
    ),
    estilo_parrafo(
        "PortadaPrograma",
        "Portada Programa",
        ppr=espaciado(0, 0) + '<w:jc w:val="center"/>',
        rpr=color(GRIS) + tam(21),
    ),
    estilo_parrafo(
        "PortadaCurso",
        "Portada Curso",
        ppr=espaciado(3000, 160) + '<w:jc w:val="center"/>',
        rpr='<w:b/><w:caps/><w:spacing w:val="20"/>' + color(ACENTO) + tam(22),
    ),
    estilo_parrafo(
        "PortadaTitulo",
        "Portada Titulo",
        ppr=espaciado(0, 120, 240) + '<w:jc w:val="center"/>',
        rpr="<w:b/><w:bCs/>" + color(AZUL) + tam(60),
    ),
    estilo_parrafo(
        "PortadaSubtitulo",
        "Portada Subtitulo",
        ppr=espaciado(0, 360) + '<w:jc w:val="center"/>',
        rpr=color(ACENTO) + tam(32),
    ),
    estilo_parrafo(
        "PortadaDescripcion",
        "Portada Descripcion",
        ppr=f'<w:pBdr><w:top w:val="single" w:sz="6" w:space="12" w:color="{ACENTO}"/></w:pBdr>'
        + espaciado(240, 0, 276)
        + '<w:ind w:left="1134" w:right="1134"/><w:jc w:val="center"/>',
        rpr="<w:i/><w:iCs/>" + color(GRIS_SUAVE) + tam(23),
    ),
    estilo_parrafo(
        "PortadaEtiqueta",
        "Portada Etiqueta",
        ppr=espaciado(2600, 100) + '<w:jc w:val="center"/>',
        rpr='<w:caps/><w:spacing w:val="20"/>' + color(GRIS) + tam(18),
    ),
    estilo_parrafo(
        "PortadaAutor",
        "Portada Autor",
        ppr=espaciado(0, 40) + '<w:jc w:val="center"/>',
        rpr="<w:b/><w:bCs/>" + color(TEXTO) + tam(26),
    ),
    estilo_parrafo(
        "PortadaPeriodo",
        "Portada Periodo",
        ppr=espaciado(700, 0) + '<w:jc w:val="center"/>',
        rpr=color(GRIS) + tam(22),
    ),
    estilo_caracter(
        "VerbatimChar",
        "Verbatim Char",
        fuentes(MONO)
        + color(AZUL)
        + tam(19)
        + '<w:shd w:val="clear" w:color="auto" w:fill="EEF2F7"/>',
    ),
    estilo_caracter("Hyperlink", "Hyperlink", color(ACENTO) + '<w:u w:val="single"/>'),
    (
        '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/>'
        '<w:uiPriority w:val="99"/><w:semiHidden/><w:unhideWhenUsed/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/>'
        '<w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/>'
        '<w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>'
    ),
    (
        '<w:style w:type="table" w:styleId="Table"><w:name w:val="Table"/><w:basedOn w:val="TableNormal"/>'
        '<w:uiPriority w:val="59"/><w:qFormat/>'
        f"<w:pPr>{espaciado(0, 0)}</w:pPr><w:rPr>{tam(18)}</w:rPr>"
        '<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblInd w:w="0" w:type="dxa"/><w:tblBorders>'
        + "".join(
            f'<w:{lado} w:val="single" w:sz="4" w:space="0" w:color="{REJILLA}"/>'
            for lado in ("top", "left", "bottom", "right", "insideH", "insideV")
        )
        + "</w:tblBorders>"
        '<w:tblCellMar><w:top w:w="57" w:type="dxa"/><w:left w:w="85" w:type="dxa"/>'
        '<w:bottom w:w="57" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr>'
        '<w:tblStylePr w:type="firstRow"><w:pPr><w:keepNext/></w:pPr>'
        '<w:rPr><w:b/><w:bCs/><w:color w:val="FFFFFF"/></w:rPr><w:tblPr/><w:trPr><w:tblHeader/></w:trPr>'
        f'<w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="{AZUL}"/><w:vAlign w:val="center"/></w:tcPr>'
        "</w:tblStylePr>"
        '<w:tblStylePr w:type="band1Horz">'
        f'<w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="{BANDA}"/></w:tcPr></w:tblStylePr>'
        "</w:style>"
    ),
]

DOC_DEFAULTS = (
    "<w:docDefaults><w:rPrDefault><w:rPr>"
    + fuentes(FUENTE)
    + color(TEXTO)
    + tam(22)
    + '<w:lang w:val="es-CO" w:eastAsia="es-CO" w:bidi="ar-SA"/>'
    "</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>"
    + espaciado(0, 120, 264)
    + "</w:pPr></w:pPrDefault></w:docDefaults>"
)


def campo(instruccion: str, valor: str) -> str:
    return (
        '<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
        f'<w:r><w:instrText xml:space="preserve"> {instruccion} </w:instrText></w:r>'
        '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
        f"<w:r><w:t>{valor}</w:t></w:r>"
        '<w:r><w:fldChar w:fldCharType="end"/></w:r>'
    )


ENCABEZADO = (
    f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="{W}" xmlns:r="{R}">'
    f'<w:p><w:pPr><w:pStyle w:val="Header"/>{borde_inferior(REJILLA, 4, 4)}</w:pPr>'
    f'<w:r><w:t xml:space="preserve">{ENCABEZADO_IZQ}</w:t></w:r><w:r><w:tab/></w:r><w:r><w:tab/></w:r>'
    f"<w:r><w:t>{ENCABEZADO_DER}</w:t></w:r></w:p></w:hdr>"
)
PIE = (
    f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="{W}" xmlns:r="{R}">'
    '<w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr>'
    '<w:r><w:t xml:space="preserve">Página </w:t></w:r>'
    + campo("PAGE", "1")
    + '<w:r><w:t xml:space="preserve"> de </w:t></w:r>'
    + campo("NUMPAGES", "1")
    + "</w:p></w:ftr>"
)
VACIO_HDR = f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="{W}" xmlns:r="{R}"><w:p><w:pPr><w:pStyle w:val="Header"/></w:pPr></w:p></w:hdr>'
VACIO_FTR = f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="{W}" xmlns:r="{R}"><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr></w:p></w:ftr>'

SECCION = (
    "<w:sectPr>"
    '<w:headerReference w:type="default" r:id="rIdEncabezado"/>'
    '<w:headerReference w:type="first" r:id="rIdEncabezadoPortada"/>'
    '<w:footerReference w:type="default" r:id="rIdPie"/>'
    '<w:footerReference w:type="first" r:id="rIdPiePortada"/>'
    f'<w:pgSz w:w="{ANCHO_PAGINA}" w:h="{ALTO_PAGINA}"/>'
    f'<w:pgMar w:top="{MARGEN}" w:right="{MARGEN}" w:bottom="{MARGEN}" w:left="{MARGEN}" '
    'w:header="709" w:footer="709" w:gutter="0"/>'
    '<w:cols w:space="708"/><w:titlePg/>'
    "</w:sectPr>"
)

PARTES_NUEVAS = {
    "word/header1.xml": (ENCABEZADO, "rIdEncabezado", REL_HEADER, CT_HEADER),
    "word/header2.xml": (VACIO_HDR, "rIdEncabezadoPortada", REL_HEADER, CT_HEADER),
    "word/footer1.xml": (PIE, "rIdPie", REL_FOOTER, CT_FOOTER),
    "word/footer2.xml": (VACIO_FTR, "rIdPiePortada", REL_FOOTER, CT_FOOTER),
}


def quitar_estilo(xml: str, id_: str) -> str:
    patron = re.compile(
        rf'<w:style\b[^>]*w:styleId="{re.escape(id_)}"[^>]*>.*?</w:style>', re.DOTALL
    )
    return patron.sub("", xml)


def ajustar_estilos(xml: str) -> str:
    xml = re.sub(
        r"<w:docDefaults>.*?</w:docDefaults>", DOC_DEFAULTS, xml, flags=re.DOTALL
    )
    for definicion in ESTILOS:
        coincidencia = re.search(r'w:styleId="([^"]+)"', definicion)
        if coincidencia is None:
            raise ValueError(f"Estilo sin w:styleId: {definicion[:60]}")
        id_ = coincidencia.group(1)
        xml = quitar_estilo(xml, id_)
    return xml.replace("</w:styles>", "".join(ESTILOS) + "</w:styles>")


def ajustar_documento(xml: str) -> str:
    xml = re.sub(r"<w:sectPr\b.*?</w:sectPr>", SECCION, xml, flags=re.DOTALL)
    if 'xmlns:r="' not in xml.split(">", 2)[1]:
        xml = xml.replace("<w:document ", f'<w:document xmlns:r="{R}" ', 1)
    return xml


def ajustar_relaciones(xml: str) -> str:
    nuevas = "".join(
        f'<Relationship Id="{rid}" Type="{tipo}" Target="{ruta.removeprefix("word/")}"/>'
        for ruta, (_, rid, tipo, _) in PARTES_NUEVAS.items()
    )
    return xml.replace("</Relationships>", nuevas + "</Relationships>")


def ajustar_tipos(xml: str) -> str:
    nuevos = "".join(
        f'<Override PartName="/{ruta}" ContentType="{ct}"/>'
        for ruta, (_, _, _, ct) in PARTES_NUEVAS.items()
    )
    return xml.replace("</Types>", nuevos + "</Types>")


def ajustar_configuracion(xml: str) -> str:
    xml = xml.replace(
        '<w:themeFontLang w:val="en-US" />', '<w:themeFontLang w:val="es-CO" />'
    )
    compat = (
        '<w:compat><w:compatSetting w:name="compatibilityMode" '
        'w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>'
    )
    if "<w:compat>" not in xml:
        xml = re.sub(
            r"(<w:characterSpacingControl[^>]*/>)", r"\1" + compat, xml, count=1
        )
    return xml


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("Uso: python plantilla.py <salida.docx>")
    salida = Path(sys.argv[1])

    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp) / "base.docx"
        subprocess.run(
            ["pandoc", "-o", str(base), "--print-default-data-file", "reference.docx"],
            check=True,
        )
        with zipfile.ZipFile(base) as origen:
            partes = {n: origen.read(n) for n in origen.namelist()}

    transformaciones = {
        "word/styles.xml": ajustar_estilos,
        "word/document.xml": ajustar_documento,
        "word/_rels/document.xml.rels": ajustar_relaciones,
        "[Content_Types].xml": ajustar_tipos,
        "word/settings.xml": ajustar_configuracion,
    }
    for nombre, funcion in transformaciones.items():
        partes[nombre] = funcion(partes[nombre].decode("utf-8")).encode("utf-8")
    for ruta, (contenido, *_resto) in PARTES_NUEVAS.items():
        partes[ruta] = contenido.encode("utf-8")

    salida.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED) as destino:
        # [Content_Types].xml debe ir primero en el paquete.
        destino.writestr("[Content_Types].xml", partes.pop("[Content_Types].xml"))
        for nombre, datos in partes.items():
            destino.writestr(nombre, datos)
    print(f"Plantilla generada: {salida}")


if __name__ == "__main__":
    main()
