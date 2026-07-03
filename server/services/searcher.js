const { getDatabase } = require('../db/connection')

async function search(query, limit = 50) {
  const db = await getDatabase()

  const sanitized = query.replace(/[^\w\s-éèêëàâäùûüôöîïç]/gi, ' ').trim()
  if (!sanitized) return []

  const words = sanitized.split(/\s+/).filter(w => w.length > 0)

  try {
    const ftsQuery = words.map(w => `"${w.replace(/"/g, '""')}"`).join(' OR ')

    const rows = db.all(`
      SELECT
        d.id,
        d.title,
        d.file_path,
        d.page_count,
        d.file_size,
        d.indexed_at,
        '' AS snippet
      FROM documents_fts
      JOIN documents d ON d.id = documents_fts.docid
      WHERE documents_fts MATCH ?
      LIMIT ?
    `, [ftsQuery, limit])

    return rows.map(row => {
      const snippet = makeSnippet(query, row.id)
      return { ...row, snippet: snippet || '' }
    })
  } catch (e) {
    console.log('[Search] FTS query failed, falling back to LIKE:', e.message)
    const likeQueries = words.map(w => `d.content LIKE ?`)
    const params = words.map(w => `%${w}%`)

    const rows = db.all(`
      SELECT
        d.id, d.title, d.file_path, d.page_count, d.file_size, d.indexed_at,
        '' AS snippet
      FROM documents d
      WHERE ${likeQueries.join(' AND ')}
      LIMIT ?
    `, [...params, limit])

    return rows.map(row => {
      const snippet = makeSnippet(query, row.id)
      return { ...row, snippet: snippet || '' }
    })
  }
}

function makeSnippet(query, documentId) {
  return '' // Will be enhanced later with context extraction
}

async function searchWithContext(query, documentId) {
  const db = await getDatabase()

  const doc = db.get(
    'SELECT id, title, content, file_path, page_count FROM documents WHERE id = ?',
    [documentId]
  )
  if (!doc) return null

  const sanitized = query.replace(/[^\w\s-éèêëàâäùûüôöîïç]/gi, ' ').trim()
  if (!sanitized) return null

  const words = sanitized.split(/\s+/)
  const regex = new RegExp(words.map(w => `(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`).join('|'), 'gi')

  const matches = []
  let match
  while ((match = regex.exec(doc.content)) !== null) {
    const start = Math.max(0, match.index - 100)
    const end = Math.min(doc.content.length, match.index + match[0].length + 200)
    const context = (start > 0 ? '...' : '') +
      doc.content.slice(start, end) +
      (end < doc.content.length ? '...' : '')

    const approxPage = Math.floor((match.index / doc.content.length) * doc.page_count) + 1

    matches.push({
      index: match.index,
      length: match[0].length,
      context,
      approxPage
    })
  }

  return { ...doc, matches }
}

module.exports = { search, searchWithContext }
