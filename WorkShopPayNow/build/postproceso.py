"""Ajustes finales al DOCX que genera pandoc.

1. Dentro de las tablas cambia el estilo Compact por TablaTexto (letra de 9 pt)
   y evita que una fila se parta entre dos páginas, que una tabla corta se
   divida y que la última fila de una tabla larga quede sola. Después de cada
   tabla deja un párrafo corto de separación.
2. Ajusta los estilos de resaltado de los bloques de código.
3. Escribe título, autores, asunto y palabras clave en las propiedades del
   archivo, tomados de los metadatos del Markdown.

Uso: python postproceso.py <documento.docx> <fuente.md>
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
import zipfile
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from xml.sax.saxutils import escape

Metadatos = dict[str, Any]


def leer_metadatos(md: Path) -> Metadatos:
    with tempfile.TemporaryDirectory() as tmp:
        plantilla = Path(tmp) / "meta.tpl"
        plantilla.write_text("$meta-json$", encoding="utf-8")
        salida = subprocess.run(
            ["pandoc", str(md), "-t", "plain", "--template", str(plantilla)],
            check=True,
            capture_output=True,
            text=True,
            encoding="utf-8",
        ).stdout
    return json.loads(salida)


def como_lista(valor: object) -> list[str]:
    if valor is None:
        return []
    return [str(v) for v in valor] if isinstance(valor, list) else [str(valor)]


FILAS_TABLA_CORTA = 12


def mantener_con_siguiente(fila: str) -> str:
    return fila.replace(
        '<w:pStyle w:val="TablaTexto" />',
        '<w:pStyle w:val="TablaTexto" /><w:keepNext />',
    )


def ajustar_tabla(tabla: str) -> str:
    tabla = re.sub(
        r'<w:pStyle w:val="Compact"\s*/>', '<w:pStyle w:val="TablaTexto" />', tabla
    )
    tabla = tabla.replace("<w:tr><w:trPr>", "<w:tr><w:trPr><w:cantSplit />")
    tabla = re.sub(
        r"<w:tr>(?!<w:trPr>)", "<w:tr><w:trPr><w:cantSplit /></w:trPr>", tabla
    )

    # Una tabla corta no se parte; en una larga, la última fila nunca queda sola en otra página.
    partes = re.split(r"(<w:tr>.*?</w:tr>)", tabla, flags=re.DOTALL)
    filas = [i for i, parte in enumerate(partes) if parte.startswith("<w:tr>")]
    unidas = filas[:-1] if len(filas) <= FILAS_TABLA_CORTA else filas[-2:-1]
    for i in unidas:
        partes[i] = mantener_con_siguiente(partes[i])
    return "".join(partes)


ESPACIO_TABLA = '<w:p><w:pPr><w:pStyle w:val="TablaEspacio" /></w:pPr></w:p>'


def ajustar_documento(xml: str) -> str:
    return re.sub(
        r"<w:tbl>.*?</w:tbl>",
        lambda m: ajustar_tabla(m.group(0)) + ESPACIO_TABLA,
        xml,
        flags=re.DOTALL,
    )


CODIGO_BLOQUE = (
    '<w:style w:type="character" w:customStyle="1" w:styleId="CodigoBloque">'
    '<w:name w:val="Codigo Bloque"/><w:basedOn w:val="DefaultParagraphFont"/>'
    '<w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Consolas" w:cs="Consolas"/>'
    '<w:sz w:val="17"/><w:szCs w:val="17"/></w:rPr></w:style>'
)


def ajustar_estilos(xml: str) -> str:
    """Los estilos de resaltado (KeywordTok, StringTok...) heredan del código en línea,
    que es más grande y tiene fondo. Se cuelgan de un estilo propio para bloques."""

    def ajustar_token(m: re.Match[str]) -> str:
        estilo = m.group(0).replace(
            '<w:basedOn w:val="VerbatimChar" />', '<w:basedOn w:val="CodigoBloque" />'
        )
        return re.sub(r"<w:shd [^>]*/>", "", estilo)

    xml = re.sub(
        r'<w:style [^>]*w:styleId="\w+Tok".*?</w:style>',
        ajustar_token,
        xml,
        flags=re.DOTALL,
    )
    return xml.replace("</w:styles>", CODIGO_BLOQUE + "</w:styles>")


def propiedades(meta: Metadatos) -> str:
    ahora = datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")
    titulo = " · ".join(filter(None, [meta.get("title"), meta.get("subtitle")]))
    campos = {
        "dc:title": titulo,
        "dc:subject": meta.get("course", ""),
        "dc:creator": "; ".join(como_lista(meta.get("author"))),
        "cp:keywords": ", ".join(como_lista(meta.get("keywords"))),
        "dc:description": meta.get("description", ""),
        "dc:language": meta.get("lang", "es-CO"),
        "cp:lastModifiedBy": "; ".join(como_lista(meta.get("author"))),
    }
    cuerpo = "".join(f"<{k}>{escape(v)}</{k}>" for k, v in campos.items())
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
        'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
        f"{cuerpo}"
        f'<dcterms:created xsi:type="dcterms:W3CDTF">{ahora}</dcterms:created>'
        f'<dcterms:modified xsi:type="dcterms:W3CDTF">{ahora}</dcterms:modified>'
        "</cp:coreProperties>"
    )


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("Uso: python postproceso.py <documento.docx> <fuente.md>")
    docx, md = Path(sys.argv[1]), Path(sys.argv[2])
    meta = leer_metadatos(md)

    with zipfile.ZipFile(docx) as origen:
        partes = {n: origen.read(n) for n in origen.namelist()}

    partes["word/document.xml"] = ajustar_documento(
        partes["word/document.xml"].decode("utf-8")
    ).encode("utf-8")
    partes["word/styles.xml"] = ajustar_estilos(
        partes["word/styles.xml"].decode("utf-8")
    ).encode("utf-8")
    partes["docProps/core.xml"] = propiedades(meta).encode("utf-8")

    temporal = docx.with_suffix(".tmp.docx")
    with zipfile.ZipFile(temporal, "w", zipfile.ZIP_DEFLATED) as destino:
        destino.writestr("[Content_Types].xml", partes.pop("[Content_Types].xml"))
        for nombre, datos in partes.items():
            destino.writestr(nombre, datos)
    temporal.replace(docx)
    print(f"Posproceso aplicado: {docx.name}")


if __name__ == "__main__":
    main()
