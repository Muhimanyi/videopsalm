function registerProjectionIpc(ipcMain, createProjectionWindow, projectionWindows) {
  ipcMain.handle('projection:create', async (_event, content) => {
    const id = createProjectionWindow(content)
    return { id }
  })

  ipcMain.handle('projection:update', async (_event, id, content) => {
    const win = projectionWindows.get(id)
    if (!win) {
      console.log('[ProjectionIPC] Window not found:', id)
      return { success: false, error: 'Window not found' }
    }
    console.log('[ProjectionIPC] Sending update to window:', id)
    win.webContents.send('projection:content', content)
    return { success: true }
  })

  ipcMain.handle('projection:close', async (_event, id) => {
    const win = projectionWindows.get(id)
    if (win) {
      win.close()
      projectionWindows.delete(id)
    }
  })

  ipcMain.handle('projection:list', async () => {
    return Array.from(projectionWindows.keys())
  })
}

module.exports = { registerProjectionIpc }
