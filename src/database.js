const sqlite3 = require("sqlite3").verbose()

const database = new sqlite3.Database("data/conversai.sqlite")

database.run(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)

database.run(`
  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY,
    project_id INTEGER NOT NULL,
    topic TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)

database.run(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY,
    conversation_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)

database.run(`
  CREATE TABLE IF NOT EXISTS knowledge_base (
    id INTEGER PRIMARY KEY,
    keyword TEXT UNIQUE NOT NULL,
    risposta TEXT NOT NULL
  )
`)

database.get("SELECT COUNT(*) AS count FROM knowledge_base", (err, row) =>
{
  if (row && row.count === 0)
  {
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["edificio più alto", "L'edificio più alto al mondo è il Burj Khalifa, situato a Dubai, con un'altezza di 828 metri."])
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["capitale della francia", "La capitale della Francia è Parigi."])
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["chi sei", "Sono un assistente virtuale simulato basato su architettura Express e SQLite."])
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["pianeta più grande", "Il pianeta più grande del sistema solare è Giove."])
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["chi ha dipinto la gioconda", "La Gioconda, nota anche come Monna Lisa, è stata dipinta da Leonardo da Vinci."])
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["montagna più alta", "La montagna più alta del mondo è il Monte Everest, con i suoi 8.848 metri s.l.m."])
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["continente più grande", "Il continente più grande del mondo è l'Asia."])
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["anno bisestile", "Un anno bisestile ha 366 giorni, uno in più rispetto a un anno normale."])
    database.run("INSERT INTO knowledge_base (keyword, risposta) VALUES (?, ?)", ["colori primari", "I colori primari tradizionali nell'arte sono rosso, giallo e blu."])
  }
})

function getAnswerFromKB(testoInput)
{
  return new Promise((resolve, reject) =>
  {
    database.get(
      "SELECT risposta FROM knowledge_base WHERE ? LIKE '%' || keyword || '%' LIMIT 1",
      [testoInput],
      (error, row) =>
      {
        if (error) {
          resolve(null)
        } else {
          resolve(row ? row.risposta : null)
        }
      }
    )
  })
}

function fetchAllProjects(onQueryComplete)
{
  database.all("SELECT * FROM projects ORDER BY updated_at DESC", (error, rows) =>
  {
    if (error) return onQueryComplete(error)
    onQueryComplete(null, rows)
  })
}

function getProjectById(id, onQueryComplete)
{
  database.get("SELECT * FROM projects WHERE id = ?", [id], (error, row) =>
  {
    if (error) return onQueryComplete(error)
    onQueryComplete(null, row)
  })
}

function createProject(name, description, onQueryComplete)
{
  if (!description) description = null
  database.run("INSERT INTO projects (name, description) VALUES (?, ?)", [name, description], function(error)
  {
    if (error) return onQueryComplete(error)
    getProjectById(this.lastID, onQueryComplete)
  })
}

function updateProject(id, name, description, onQueryComplete)
{
  if (!description) description = null
  database.run("UPDATE projects SET name = ?, description = ?, updated_at = datetime('now') WHERE id = ?", [name, description, id], function(error)
  {
    if (error) return onQueryComplete(error)
    getProjectById(id, onQueryComplete)
  })
}

function deleteProject(id, onQueryComplete)
{
  database.run("DELETE FROM projects WHERE id = ?", [id], function(error)
  {
    if (error) return onQueryComplete(error)
    onQueryComplete(null, this.changes > 0)
  })
}

function touchProject(id, onQueryComplete)
{
  database.run("UPDATE projects SET updated_at = datetime('now') WHERE id = ?", [id], function(error)
  {
    if (error) return onQueryComplete(error)
    onQueryComplete(null, true)
  })
}

function getConversationsByProject(projectId, onQueryComplete)
{
  database.all(
    "SELECT * FROM conversations WHERE project_id = ? ORDER BY updated_at DESC", 
    [projectId], 
    (error, rows) =>
    {
      if (error) return onQueryComplete(error)
      onQueryComplete(null, rows)
    }
  )
}

function getConversationById(id, onQueryComplete)
{
  database.get(
    "SELECT * FROM conversations WHERE id = ?", 
    [id], 
    (error, row) =>
    {
      if (error) return onQueryComplete(error)
      onQueryComplete(null, row)
    }
  )
}

function createConversation(projectId, topic, onQueryComplete)
{
  database.run(
    "INSERT INTO conversations (project_id, topic) VALUES (?, ?)", 
    [projectId, topic], 
    function(error)
    {
      if (error) return onQueryComplete(error)
      getConversationById(this.lastID, onQueryComplete)
    }
  )
}

function updateTime(id, onQueryComplete)
{
  database.run(
    "UPDATE conversations SET updated_at = datetime('now') WHERE id = ?", 
    [id], 
    function(error)
    {
      if (error) return onQueryComplete(error)
      onQueryComplete(null, true)
    }
  )
}

function getMessageById(id, onQueryComplete)
{
  database.get(
    "SELECT * FROM messages WHERE id = ?", 
    [id], 
    (error, row) =>
    {
      if (error) return onQueryComplete(error)
      onQueryComplete(null, row)
    }
  )
}

function getMessagesByConversation(conversationId, onQueryComplete)
{
  database.all(
    "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC", 
    [conversationId], 
    (error, rows) =>
    {
      if (error) return onQueryComplete(error)
      onQueryComplete(null, rows)
    }
  )
}

function createMessage(conversationId, role, content, onQueryComplete)
{
  database.run(
    "INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)", 
    [conversationId, role, content], 
    function(error)
    {
      if (error) return onQueryComplete(error)
      getMessageById(this.lastID, onQueryComplete)
    }
  )
}

module.exports =
{
  getAnswerFromKB,
  fetchAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  touchProject,
  getConversationsByProject,
  getConversationById,
  createConversation,
  updateTime,
  getMessagesByConversation,
  createMessage
}