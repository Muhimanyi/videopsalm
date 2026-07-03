const initSqlJs = require('sql.js')
const path = require('path')
const fs = require('fs')

const DB_PATH = path.join(__dirname, '..', '..', 'databases', 'pdf-inspector.db')

let db = null
let SQL = null
let rawDb = null

function createWrapper(database) {
  function prepare(sql) {
    return database.prepare(sql)
  }

  function run(sql, params = []) {
    database.run(sql, params)
    const changes = database.getRowsModified()
    const lastId = database.exec("SELECT last_insert_rowid() as id")
    const lastInsertRowid = lastId.length > 0 ? lastId[0].values[0][0] : null
    return { changes, lastInsertRowid }
  }

  function get(sql, params = []) {
    const stmt = database.prepare(sql)
    stmt.bind(params)
    try {
      if (stmt.step()) return stmt.getAsObject()
      return undefined
    } finally {
      stmt.free()
    }
  }

  function all(sql, params = []) {
    const stmt = database.prepare(sql)
    stmt.bind(params)
    const rows = []
    try {
      while (stmt.step()) rows.push(stmt.getAsObject())
      return rows
    } finally {
      stmt.free()
    }
  }

  function exec(sql) {
    database.exec(sql)
  }

  return { prepare, run, get, all, exec }
}

async function getDatabase() {
  if (!db) {
    const dir = path.dirname(DB_PATH)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    if (!SQL) SQL = await initSqlJs()

    let buffer = null
    if (fs.existsSync(DB_PATH)) {
      buffer = fs.readFileSync(DB_PATH)
    }

    rawDb = new SQL.Database(buffer)
    db = createWrapper(rawDb)
    db.exec('PRAGMA foreign_keys = ON')
  }
  return db
}

async function initDatabase() {
  const db = await getDatabase()

  db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      file_path TEXT NOT NULL UNIQUE,
      file_size INTEGER DEFAULT 0,
      page_count INTEGER DEFAULT 0,
      content TEXT,
      indexed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  try {
    db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts4(
        title,
        content
      )
    `)
  } catch (e) {
    console.log('[DB] FTS4 may already exist:', e.message)
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS highlights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      document_id INTEGER NOT NULL,
      page_number INTEGER NOT NULL,
      selected_text TEXT NOT NULL,
      start_index INTEGER,
      end_index INTEGER,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
    )
  `)

  await saveDatabase()
  console.log('[DB] Database initialized')
}

async function saveDatabase() {
  if (rawDb) {
    const data = rawDb.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(DB_PATH, buffer)
  }
}

module.exports = { getDatabase, initDatabase, saveDatabase }
