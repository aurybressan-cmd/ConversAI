function drawProjectMenu(projects, activeId)
{
  const list = document.querySelector("#project-list");
  list.textContent = "";

  if (projects.length === 0)
  {
    list.innerHTML = '<li class="nav-empty">Nessun progetto</li>';
    return;
  }

  for (const project of projects)
  {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.setAttribute("type", "button");
    btn.dataset.projectId = project.id;

    const nameSpan = document.createElement("span");
    nameSpan.setAttribute("class", "project-name");
    nameSpan.textContent = project.name;
    btn.append(nameSpan);

    if (project.description)
    {
      const descSpan = document.createElement("span");
      descSpan.setAttribute("class", "project-description");
      descSpan.textContent = project.description;
      btn.append(descSpan);
    }

    if (Number(project.id) === Number(activeId))
    {
      btn.classList.add("is-active");

      const actions = document.createElement("span");
      actions.setAttribute("class", "nav-actions");
      
      actions.innerHTML = `
        <button type="button" class="btn-icon" data-action="edit-project" data-project-id="${project.id}">✎</button>
        <button type="button" class="btn-icon" data-action="delete-project" data-project-id="${project.id}">×</button>
      `;
      li.append(btn, actions);
    } else
    {
      li.append(btn);
    }

    list.append(li);
  }
}


function renderConversationList(conversations, activeId)
{
  const list = document.querySelector("#conversation-list");
  list.textContent = "";

  if (conversations.length === 0)
  {
    list.innerHTML = '<li class="nav-empty">Nessuna conversazione</li>';
    return;
  }

  for (const conv of conversations)
  {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    
    btn.setAttribute("type", "button");
    btn.dataset.conversationId = conv.id;
    btn.textContent = conv.topic;

    if (Number(conv.id) === Number(activeId))
    {
      btn.classList.add("is-active");
    }

    li.append(btn);
    list.append(li);
  }
}


function drawChatHistory(messages)
{
  const list = document.querySelector("#chat-history");
  list.textContent = "";
  
  for (const msg of messages)
  {
    list.append(createMessage(msg));
  }
  
  const scrollArea = document.querySelector(".chat-scroll-area");
  scrollArea.scrollTop = scrollArea.scrollHeight;
}

function insertNewMessage(msg)
{
  const chatList = document.querySelector("#chat-history");
  chatList.append(createMessage(msg));
  
  const scrollContainer = document.querySelector(".chat-scroll-area");
  scrollContainer.scrollTop = scrollContainer.scrollHeight;
}

function createMessage(msg)
{
  const article = document.createElement("article");
  article.setAttribute("class", "message");
  article.dataset.messageAuthorRole = msg.role;

  const content = document.createElement("p");
  content.setAttribute("class", "message-text");
  content.textContent = msg.content;

  const time = document.createElement("time");
  time.setAttribute("class", "message-time");
  time.textContent = formatTime(msg.created_at);

  article.append(content, time);
  
  return article;
}

function formatTime(dateStr)
{
  const d = new Date(dateStr.replace(" ", "T") + "Z");
  
  let hh = d.getHours();
  let mm = d.getMinutes();
  
  if (hh < 10)
  {
    hh = "0" + hh;
  }
  
  if (mm < 10)
  {
    mm = "0" + mm;
  }
  
  return hh + ":" + mm;
}

function showAlert(text, isError)
{
  const el = document.querySelector("#status-message");
  el.textContent = text;
  
  el.setAttribute("class", "status-message");
  
  if (isError)
  {
    el.classList.add("is-error");
  } else
  {
    el.classList.add("is-success");
  }
  
  el.hidden = false;
  
  setTimeout(() =>
  {
    el.hidden = true;
    el.textContent = "";
  }, 4000);
}

function showChatArea(topic)
{
  const startPanel = document.querySelector("#start-panel");
  const convBox = document.querySelector("#conversation-box");
  const chatTopic = document.querySelector("#chat-topic");

  startPanel.hidden = true;
  convBox.hidden = false;
  chatTopic.textContent = topic;
  document.title = "ConversAI — " + topic;
}

function displayStartPanel()
{
  const startPanel = document.querySelector("#start-panel");
  const convBox = document.querySelector("#conversation-box");

  startPanel.hidden = false;
  convBox.hidden = true;
  document.title = "ConversAI";
}