const { shell } = require('electron')
const path = require('path')

function registerPdfIpc(ipcMain) {
  ipcMain.handle('pdf:open', async (_event, filePath, page = 1) => {
    try {
      await shell.openPath(filePath)
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  })
}

module.exports = { registerPdfIpc }
