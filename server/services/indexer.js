const fs = require('fs')
const path = require('path')
const { getDatabase, saveDatabase } = require('../db/connection')

let pdfjsLib = null

async function getPdfjs() {
  if (!pdfjsLib) {
    pdfjsLib = await import('pdfjs-dist')
  }
  return pdfjsLib
}

async function extractTextFromPdf(filePath) {
  const pdfjs = await getPdfjs()
  const data = new Uint8Array(fs.readFileSync(filePath))
  const doc = await pdfjs.getDocument({ data }).promise
  const numPages = doc.numPages
  const pages = []

  for (let i = 1; i <= numPages; i++) {
    const page = await doc.getPage(i)
    const content = await page.getTextContent()
    const text = content.items.map(item => item.str).join(' ')
    pages.push(text)
  }

  return { text: pages.join('\n\n'), numPages }
}

async function indexDocument(filePath) {
  const stats = fs.statSync(filePath)
  const title = path.basename(filePath, '.pdf')

  const { text, numPages } = await extractTextFromPdf(filePath)

  const db = await getDatabase()

  const existing = db.get('SELECT id FROM documents WHERE file_path = ?', [filePath])

  if (existing) {
    db.run(
      `UPDATE documents SET title = ?, file_size = ?, page_count = ?, content = ?, indexed_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [title, stats.size, numPages, text, existing.id]
    )
    db.run('DELETE FROM documents_fts WHERE docid = ?', [existing.id])
    db.run('INSERT INTO documents_fts (docid, title, content) VALUES (?, ?, ?)',
      [existing.id, title, text])
    await saveDatabase()
    return { id: existing.id, title, pageCount: numPages, updated: true }
  }

  const result = db.run(
    `INSERT INTO documents (title, file_path, file_size, page_count, content) VALUES (?, ?, ?, ?, ?)`,
    [title, filePath, stats.size, numPages, text]
  )

  const newId = result.lastInsertRowid

  try {
    db.run('INSERT INTO documents_fts (docid, title, content) VALUES (?, ?, ?)',
      [newId, title, text])
  } catch (e) {
    console.log('[Indexer] FTS insert warning:', e.message)
  }

  await saveDatabase()

  return { id: newId, title, pageCount: numPages, updated: false }
}

async function indexDirectory(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
  const pdfs = entries
    .filter(e => e.isFile() && e.name.toLowerCase().endsWith('.pdf'))
    .map(e => path.join(dirPath, e.name))

  const results = []
  for (const pdfPath of pdfs) {
    try {
      const result = await indexDocument(pdfPath)
      results.push({ ...result, filePath: pdfPath })
    } catch (err) {
      results.push({ filePath: pdfPath, error: err.message })
    }
  }
  return results
}

async function removeDocument(id) {
  const db = await getDatabase()
  db.run('DELETE FROM documents_fts WHERE docid = ?', [id])
  db.run('DELETE FROM documents WHERE id = ?', [id])
  await saveDatabase()
}

module.exports = { indexDocument, indexDirectory, removeDocument }
