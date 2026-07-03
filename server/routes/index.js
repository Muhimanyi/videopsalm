const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { indexDocument, indexDirectory } = require('../services/indexer')

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'databases', 'uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const upload = multer({ dest: UPLOAD_DIR })

router.post('/file', upload.single('pdf'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })
  try {
    const result = await indexDocument(req.file.path)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/files', async (req, res) => {
  const { paths } = req.body
  if (!paths || !Array.isArray(paths)) {
    return res.status(400).json({ error: 'paths must be an array' })
  }

  const results = []
  for (const filePath of paths) {
    try {
      const result = await indexDocument(filePath)
      results.push({ ...result, filePath })
    } catch (err) {
      results.push({ filePath, error: err.message })
    }
  }
  res.json(results)
})

router.post('/directory', async (req, res) => {
  const { dirPath } = req.body
  if (!dirPath) return res.status(400).json({ error: 'dirPath required' })
  try {
    const results = await indexDirectory(dirPath)
    res.json(results)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
