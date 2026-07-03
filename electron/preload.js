const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // PDF control
  openPdf: (filePath, page) => ipcRenderer.invoke('pdf:open', filePath, page),

  // File dialogs
  selectDirectory: () => ipcRenderer.invoke('file:selectDirectory'),
  selectPdfFiles: () => ipcRenderer.invoke('file:selectPdfs'),

  // Projection
  projectText: (content) => ipcRenderer.invoke('projection:create', content),
  updateProjection: (id, content) => ipcRenderer.invoke('projection:update', id, content),
  onProjectionClosed: (callback) => {
    ipcRenderer.on('projection:closed', (_event, id) => callback(id))
  },
  onProjectionContent: (callback) => {
    ipcRenderer.on('projection:content', (_event, content) => callback(content))
  },

  // API via Express backend
  search: (query) => ipcRenderer.invoke('search:query', query),
  indexDocuments: (paths) => ipcRenderer.invoke('index:documents', paths),
  indexDirectory: (dirPath) => ipcRenderer.invoke('index:directory', dirPath),
  getDocuments: () => ipcRenderer.invoke('documents:list'),
  getDocument: (id) => ipcRenderer.invoke('documents:get', id),
  getHighlights: (id) => ipcRenderer.invoke('documents:highlights', id),
  deleteDocument: (id) => ipcRenderer.invoke('documents:delete', id),

  // App
  getVersion: () => ipcRenderer.invoke('app:version')
})
