require('express-async-errors')
const express = require('express')
const cors = require('cors')
const path = require('path')
const { initDatabase } = require('./db/connection')
const searchRoutes = require('./routes/search')
const documentRoutes = require('./routes/documents')
const indexRoutes = require('./routes/index')

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

app.use('/api/search', searchRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/index', indexRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use((err, _req, res, _next) => {
  console.error('[Error]', err)
  res.status(500).json({ error: err.message || 'Internal error' })
})

let server = null

async function startServer() {
  await initDatabase()
  return new Promise((resolve) => {
    server = app.listen(PORT, () => {
      console.log(`[PDF Inspector] Backend running on http://localhost:${PORT}`)
      resolve()
    })
  })
}

function stopServer() {
  if (server) server.close()
}

module.exports = { app, startServer, stopServer }
