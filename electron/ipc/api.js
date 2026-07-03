const http = require('http')

const API_BASE = 'http://localhost:3001/api/'

function apiFetch(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE)
    const opts = {
      method: options.method || 'GET',
      headers: { 'Content-Type': 'application/json', ...options.headers }
    }

    const req = http.request(url, opts, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch {
          resolve(data)
        }
      })
    })

    req.on('error', reject)

    if (options.body) {
      req.write(JSON.stringify(options.body))
    }
    req.end()
  })
}

function registerApiIpc(ipcMain) {
  ipcMain.handle('documents:list', async () => {
    return apiFetch('documents')
  })

  ipcMain.handle('documents:delete', async (_event, id) => {
    return apiFetch(`documents/${id}`, { method: 'DELETE' })
  })

  ipcMain.handle('search:query', async (_event, query) => {
    return apiFetch(`search?q=${encodeURIComponent(query)}`)
  })

  ipcMain.handle('index:documents', async (_event, paths) => {
    return apiFetch('index/files', {
      method: 'POST',
      body: { paths }
    })
  })

  ipcMain.handle('index:directory', async (_event, dirPath) => {
    return apiFetch('index/directory', {
      method: 'POST',
      body: { dirPath }
    })
  })

  ipcMain.handle('documents:get', async (_event, id) => {
    return apiFetch(`documents/${id}`)
  })

  ipcMain.handle('documents:highlights', async (_event, id) => {
    return apiFetch(`documents/${id}/highlights`)
  })
}

module.exports = { registerApiIpc }
