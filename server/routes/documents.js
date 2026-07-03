const express = require('express')
const router = express.Router()
const { getDatabase, saveDatabase } = require('../db/connection')

router.get('/', async (req, res) => {
  const db = await getDatabase()
  const docs = db.all(`
    SELECT id, title, file_path, file_size, page_count, indexed_at, created_at
    FROM documents ORDER BY indexed_at DESC
  `)
  res.json(docs)
})

router.delete('/:id', async (req, res) => {
  const db = await getDatabase()
  const result = db.run('DELETE FROM documents WHERE id = ?', [req.params.id])
  await saveDatabase()
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' })
  res.json({ success: true })
})

router.get('/:id', async (req, res) => {
  const db = await getDatabase()
  const doc = db.get(`
    SELECT id, title, file_path, file_size, page_count, indexed_at, created_at
    FROM documents WHERE id = ?
  `, [req.params.id])
  if (!doc) return res.status(404).json({ error: 'Not found' })
  res.json(doc)
})

router.get('/:id/file', async (req, res) => {
  const db = await getDatabase()
  const doc = db.get('SELECT file_path FROM documents WHERE id = ?', [req.params.id])
  if (!doc) return res.status(404).json({ error: 'Not found' })
  if (!require('fs').existsSync(doc.file_path)) {
    return res.status(404).json({ error: 'File not found on disk' })
  }
  res.sendFile(doc.file_path)
})

router.get('/:id/highlights', async (req, res) => {
  const db = await getDatabase()
  const highlights = db.all(
    'SELECT * FROM highlights WHERE document_id = ? ORDER BY page_number, start_index',
    [req.params.id]
  )
  res.json(highlights)
})

router.post('/:id/highlights', async (req, res) => {
  const { pageNumber, selectedText, startIndex, endIndex, notes } = req.body
  const db = await getDatabase()
  const result = db.run(
    `INSERT INTO highlights (document_id, page_number, selected_text, start_index, end_index, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.params.id, pageNumber, selectedText, startIndex, endIndex, notes || null]
  )
  await saveDatabase()
  res.json({ id: result.lastInsertRowid })
})

module.exports = router
