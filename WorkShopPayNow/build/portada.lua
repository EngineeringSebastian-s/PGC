-- Filtro de pandoc para el DOCX del taller.
-- Arma la portada con los metadatos del Markdown, inserta el índice como un
-- campo TOC de Word y quita los metadatos que pandoc pintaría como bloque de
-- título. Los saltos de página los ponen los estilos (TOC Heading y Heading 1).

local stringify = pandoc.utils.stringify

local function escapar_xml(texto)
  return (texto:gsub('&', '&amp;'):gsub('<', '&lt;'):gsub('>', '&gt;'))
end

local function parrafo(estilo, contenido)
  local inlines = type(contenido) == 'string' and pandoc.Inlines(contenido) or contenido
  return pandoc.Div({ pandoc.Para(inlines) }, { ['custom-style'] = estilo })
end

local function indice(titulo)
  return pandoc.RawBlock('openxml', table.concat({
    '<w:p><w:pPr><w:pStyle w:val="TOCHeading"/></w:pPr>',
    '<w:r><w:t xml:space="preserve">', escapar_xml(titulo), '</w:t></w:r></w:p>',
    '<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r>',
    '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r>',
    '<w:r><w:fldChar w:fldCharType="separate"/></w:r>',
    '<w:r><w:t>Actualice el índice: clic derecho sobre este texto y luego "Actualizar campo".</w:t></w:r>',
    '<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>',
  }))
end

function Pandoc(doc)
  local m = doc.meta
  local portada = {}
  local function agregar(estilo, valor)
    if valor ~= nil then
      table.insert(portada, parrafo(estilo, valor))
    end
  end

  agregar('Portada Institucion', m.institution)
  agregar('Portada Programa', m.program)
  agregar('Portada Curso', m.course)
  agregar('Portada Titulo', m.title)
  agregar('Portada Subtitulo', m.subtitle)
  agregar('Portada Descripcion', m.description)

  if m.author then
    agregar('Portada Etiqueta', 'Presentado por')
    local autores = pandoc.utils.type(m.author) == 'List' and m.author or { m.author }
    for _, autor in ipairs(autores) do
      agregar('Portada Autor', stringify(autor))
    end
  end
  if m.period then
    agregar('Portada Periodo', 'Periodo académico ' .. stringify(m.period))
  end

  table.insert(portada, indice(m['toc-title'] and stringify(m['toc-title']) or 'Contenido'))

  -- Sin estos campos pandoc no genera su propio bloque de título.
  -- El posproceso escribe título y autores en las propiedades del archivo.
  m.title, m.subtitle, m.author, m.date = nil, nil, nil, nil

  local bloques = pandoc.Blocks(portada)
  bloques:extend(doc.blocks)
  doc.blocks = bloques
  doc.meta = m
  return doc
end

-- El párrafo que presenta un bloque de código se queda en la misma página que él.
function Blocks(bloques)
  for i = 1, #bloques - 1 do
    if bloques[i].t == 'Para' and bloques[i + 1].t == 'CodeBlock' then
      bloques[i] = pandoc.Div({ bloques[i] }, { ['custom-style'] = 'Texto Previo' })
    end
  end
  return bloques
end
