const { createWorker } = require('tesseract.js')

let worker = null

async function getWorker() {
  if (!worker) {
    worker = await createWorker('fra+eng')
  }
  return worker
}

async function ocrPdf(imagePath) {
  const w = await getWorker()
  const { data } = await w.recognize(imagePath)
  return data.text
}

async function terminateWorker() {
  if (worker) {
    await worker.terminate()
    worker = null
  }
}

module.exports = { ocrPdf, terminateWorker }
