const express = require('express')
const router = express.Router()
const { search, searchWithContext } = require('../services/searcher')

router.get('/', async (req, res) => {
  const { q, limit } = req.query
  if (!q || q.trim().length === 0) {
    return res.json({ results: [] })
  }
  const results = await search(q, parseInt(limit) || 50)
  res.json({ results })
})

router.get('/context', async (req, res) => {
  const { q, documentId } = req.query
  if (!q || !documentId) {
    return res.status(400).json({ error: 'Missing query or documentId' })
  }
  const result = await searchWithContext(q, parseInt(documentId))
  if (!result) return res.status(404).json({ error: 'Document not found' })
  res.json(result)
})

module.exports = router
