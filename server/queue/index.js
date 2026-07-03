const { indexDocument } = require('../services/indexer')

class IndexQueue {
  constructor() {
    this.queue = []
    this.processing = false
  }

  add(filePath) {
    this.queue.push(filePath)
    this.process()
  }

  addMany(filePaths) {
    this.queue.push(...filePaths)
    this.process()
  }

  async process() {
    if (this.processing || this.queue.length === 0) return
    this.processing = true

    while (this.queue.length > 0) {
      const filePath = this.queue.shift()
      try {
        await indexDocument(filePath)
      } catch (err) {
        console.error(`[Queue] Failed to index ${filePath}:`, err.message)
      }
    }

    this.processing = false
  }

  get length() {
    return this.queue.length
  }

  get isProcessing() {
    return this.processing
  }
}

module.exports = new IndexQueue()
