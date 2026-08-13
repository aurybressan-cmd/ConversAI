const express = require("express")
const database = require("./database")
const { generateReply } = require("./assistant")
const app = express()
const port = 3000

app.use(express.static("public"))
app.use(express.json())


app.get("/api/projects", (req, res) =>
{
  database.fetchAllProjects((error, projects) =>
  {
    if (error)
    {
      console.error(error)
      return res.status(500).json({ error: "Errore interno del server" })
    }
    res.status(200).json(projects)
  })
})

app.post("/api/projects", (req, res) =>
{
  const incomingName = req.body.name
  if (!incomingName || typeof incomingName !== "string")
  {
    return res.status(400).json({ error: "Il nome del progetto è obbligatorio" })
  }

  const name = incomingName.trim()
  const description = req.body.description

  database.createProject(name, description, (error, project) =>
  {
    if (error)
    {
      console.error(error)
      return res.status(500).json({ error: "Errore interno del server" })
    }
    res.status(201).json(project)
  })
})

app.put("/api/projects/:id", (req, res) =>
{
  const id = Number(req.params.id)
  const incomingName = req.body.name
  
  if (!incomingName || typeof incomingName !== "string")
  {
    return res.status(400).json({ error: "Il nome del progetto è obbligatorio" })
  }

  const name = incomingName.trim()
  const description = req.body.description

  database.updateProject(id, name, description, (error, project) =>
  {
    if (error)
    {
      console.error(error)
      return res.status(500).json({ error: "Errore interno del server" })
    }
    res.status(200).json(project)
  })
})

app.delete("/api/projects/:id", (req, res) =>
{
  const id = Number(req.params.id)
  database.deleteProject(id, (error, deleted) =>
  {
    if (error)
    {
      console.error(error)
      return res.status(500).json({ error: "Errore interno del server" })
    }
    if (!deleted)
    {
      return res.status(404).json({ error: "Progetto non trovato" })
    }
    res.status(204).end()
  })
})


app.get("/api/projects/:projectId/conversations", (req, res) =>
{
  const projectId = Number(req.params.projectId)
  
  database.getConversationsByProject(projectId, (error, conversations) =>
  {
    if (error)
    {
      console.error(error)
      return res.status(500).json({ error: "Errore interno del server" })
    }
    res.status(200).json(conversations)
  })
})

app.post("/api/projects/:projectId/conversations", (req, res) =>
{
  const projectId = Number(req.params.projectId)
  const incomingTopic = req.body.topic

  if (!incomingTopic || typeof incomingTopic !== "string")
  {
    return res.status(400).json({ error: "Il topic è obbligatorio" })
  }

  const topic = incomingTopic.trim()

  database.createConversation(projectId, topic, (error, conversation) =>
  {
    if (error)
    {
      console.error(error)
      return res.status(500).json({ error: "Errore interno del server" })
    }
    res.status(201).json(conversation)
  })
})


app.get("/api/conversations/:conversationId/messages", (req, res) =>
{
  const conversationId = Number(req.params.conversationId)
  
  database.getMessagesByConversation(conversationId, (error, messages) =>
  {
    if (error)
    {
      console.error(error)
      return res.status(500).json({ error: "Errore interno del server" })
    }
    res.status(200).json(messages)
  })
})

app.post("/api/conversations/:conversationId/messages", (req, res) =>
{
  const conversationId = Number(req.params.conversationId)
  const textContent = req.body.content

  if (!textContent || typeof textContent !== "string")
  {
    return res.status(400).json({ error: "Il contenuto del messaggio è obbligatorio" })
  }

  const content = textContent.trim()

  database.createMessage(conversationId, "user", content, (error, userMessage) =>
  {
    if (error)
    {
      console.error(error)
      return res.status(500).json({ error: "Errore interno del server" })
    }

    database.updateTime(conversationId, (touchErr) =>
    {
      if (touchErr) 
      {
        console.error("Errore nell'aggiornamento della conversazione:", touchErr)
      }
    })

    generateReply(content).then(modelResponse =>
    {
      database.createMessage(conversationId, "assistant", modelResponse, (err, assistantMessage) =>
      {
        if (err)
        {
          console.error(err)
          return res.status(500).json({ error: "Errore interno del server" })
        }
        
        res.status(201).json({ userMessage, assistantMessage })
      })
    }).catch(aiError =>
    {
      console.error(aiError)
      res.status(500).json({ error: "Errore interno del server durante la generazione" })
    })
  })
})

app.listen(port, () =>
{
  console.log(`Server running at http://localhost:${port}`)
})