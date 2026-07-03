const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { registerPdfIpc } = require('./ipc/pdf')
const { registerProjectionIpc } = require('./ipc/projection')
const { registerFileIpc } = require('./ipc/file')
const { registerApiIpc } = require('./ipc/api')
const { startServer } = require('../server/index')

let mainWindow = null
const projectionWindows = new Map()

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    title: 'PDF Inspector',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.on('closed', () => { mainWindow = null })
}

function createProjectionWindow(content) {
  const projWin = new BrowserWindow({
    width: 600,
    height: 400,
    frame: true,
    alwaysOnTop: true,
    fullscreen: true,
    title: 'Projection',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  const id = Date.now().toString()
  projectionWindows.set(id, projWin)

  if (process.env.NODE_ENV === 'development') {
    projWin.loadURL(`http://localhost:5173/#/projection/${id}`)
  } else {
    projWin.loadFile(path.join(__dirname, '..', 'dist', 'index.html'), {
      hash: `/projection/${id}`
    })
  }

  projWin.on('closed', () => {
    projectionWindows.delete(id)
    mainWindow?.webContents.send('projection:closed', id)
  })

  projWin.webContents.on('did-finish-load', () => {
    projWin.webContents.send('projection:content', content)
  })

  return id
}

app.whenReady().then(async () => {
  await startServer()
  registerPdfIpc(ipcMain)
  registerProjectionIpc(ipcMain, createProjectionWindow, projectionWindows)
  registerFileIpc(ipcMain)
  registerApiIpc(ipcMain)
  createMainWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (mainWindow === null) createMainWindow()
})
