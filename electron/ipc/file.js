const { dialog } = require('electron')

function registerFileIpc(ipcMain) {
  ipcMain.handle('file:selectDirectory', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('file:selectPdfs', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    })
    return result.canceled ? [] : result.filePaths
  })

  ipcMain.handle('app:version', async () => {
    const pkg = require('../../package.json')
    return pkg.version
  })
}

module.exports = { registerFileIpc }
