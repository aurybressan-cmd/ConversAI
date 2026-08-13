let projects = [];
let conversations = [];
let activeProjectID = null;
let activeChatID = null;

const projectListEl = document.querySelector("#project-list");
const conversationListEl = document.querySelector("#conversation-list");
const promptForm = document.querySelector("#prompt-form");
const promptInput = document.querySelector("#chat-input-field");
const btnSend = document.querySelector("#btn-submit");
const btnNewProject = document.querySelector("#btn-new-project");
const btnNewConversation = document.querySelector("#btn-new-conversation");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebar = document.querySelector("#sidebar");

const conversationsSection = conversationListEl.closest(".sidebar-section");

if (conversationsSection)
{
  conversationsSection.style.display = "none";
}
showProjects();

projectListEl.addEventListener("click", handleProjectListClick);
conversationListEl.addEventListener("click", handleConversationListClick);
promptForm.addEventListener("submit", handleFormSubmit);
btnNewProject.addEventListener("click", createNewProjectFlow);
btnNewConversation.addEventListener("click", handleNewConversation);
sidebarToggle.addEventListener("click", toggleSidebar);

const mobileQuery = window.matchMedia("(max-width: 639px)");
mobileQuery.addEventListener("change", handleMobileResize);

function toggleSidebar()
{
  sidebar.classList.toggle("is-visible");
}

function handleMobileResize()
{
  if (!mobileQuery.matches)
  {
    sidebar.classList.remove("is-visible");
  }
}

function handleFormSubmit(event)
{
  event.preventDefault();
  sendMessage();
}

function handleConversationListClick(event)
{
  const btn = event.target.closest("button[data-conversation-id]");
  if (btn)
  {
    selectConversation(Number(btn.dataset.conversationId));
    sidebar.classList.remove("is-visible");
  }
}

function handleProjectListClick(event)
{
  const targetBtn = event.target.closest("button");
  if (!targetBtn) return;

  const action = targetBtn.dataset.action;
  const projectId = Number(targetBtn.dataset.projectId);

  if (!projectId) return;

  if (action === "edit-project")
  {
    handleEditProject(projectId);
  } else if (action === "delete-project")
  {
    handleDeleteProject(projectId);
  } else
  {
    selectProject(projectId);
  }
}


function showProjects()
{
  apiGetProjects()
    .then(handleProjectsLoaded)
    .catch(showProjectError);
}

function handleProjectsLoaded(data)
{
  projects = data;
  drawProjectMenu(projects, activeProjectID);
}

function showProjectError()
{
  showAlert("Errore nel recupero dei progetti", true);
}

function loadConversations(projectId)
{
  apiGetConversations(projectId)
    .then(handleConversationsLoaded)
    .catch(showConversationError);
}

function handleConversationsLoaded(data)
{
  conversations = data;
  renderConversationList(conversations, activeChatID);
}

function showConversationError()
{
  showAlert("Errore nel recupero delle conversazioni", true);
}


function selectProject(id)
{
  activeProjectID = id;
  activeChatID = null;
  drawProjectMenu(projects, activeProjectID);
  btnNewConversation.disabled = false;
  displayStartPanel();
  loadConversations(id);
  
  if (conversationsSection)
  {
    conversationsSection.style.display = "block";
  }
}

function selectConversation(id)
{
  activeChatID = id;
  renderConversationList(conversations, activeChatID);

  const conv = conversations.find(c => c.id === id);
  showChatArea(conv.topic);

  apiGetMessages(id)
    .then(messages =>
    {
      drawChatHistory(messages);
      promptInput.focus();
    })
    .catch(() => showAlert("Errore nel recupero dei messaggi", true));
}


function sendMessage()
{
  const content = promptInput.value.trim();
  if (!content) return;

  const sentToConversationId = activeChatID;
  btnSend.disabled = true;

  apiSendMessage(sentToConversationId, content)
    .then(result =>
    {
      promptInput.value = "";
      if (sentToConversationId === activeChatID)
      {
        insertNewMessage(result.userMessage);
        insertNewMessage(result.assistantMessage);
      }
    })
    .catch(error =>
    {
      const messaggioUtenteErrore = error.data && error.data.userMessage;
      if (messaggioUtenteErrore && sentToConversationId === activeChatID)
      {
        insertNewMessage(messaggioUtenteErrore);
      }
      showAlert(error.message, true);
    })
    .then(() =>
    {
      btnSend.disabled = false;
      promptInput.focus();
      loadConversations(activeProjectID);
      showProjects();
    });
}

function createNewProjectFlow()
{
  const rawName = prompt("Nome del nuovo progetto:");
  if (!rawName || rawName.trim().length === 0) return;

  const rawDesc = prompt("Descrizione (opzionale):");
  const description = rawDesc ? rawDesc.trim() : null;

  apiCreateProject(rawName.trim(), description)
    .then(project =>
    {
      projects.unshift(project);
      selectProject(project.id);
      showAlert("Progetto creato", false);
    })
    .catch(() => showAlert("Errore nella creazione del progetto", true));
}

function handleNewConversation()
{
  const rawTopic = prompt("Topic della nuova conversazione:");
  if (!rawTopic || rawTopic.trim().length === 0) return;

  apiCreateConversation(activeProjectID, rawTopic.trim())
    .then(conv =>
    {
      conversations.unshift(conv);
      selectConversation(conv.id);
      showAlert("Conversazione creata", false);
    })
    .catch(() => showAlert("Errore nella creazione della conversazione", true));
}

function handleEditProject(id)
{
  const project = projects.find(p => p.id === id);
  const rawName = prompt("Nuovo nome del progetto:", project.name);
  if (!rawName || rawName.trim().length === 0) return;

  const currentDescription = project.description || "";
  const rawDesc = prompt("Descrizione (opzionale):", currentDescription);
  
  const newDescription = rawDesc ? rawDesc.trim() : null;

  apiUpdateProject(id, rawName.trim(), newDescription)
    .then(() =>
    {
      showProjects();
      showAlert("Progetto modificato", false);
    })
    .catch(() => showAlert("Errore nella modifica del progetto", true));
}

function handleDeleteProject(id)
{
  const project = projects.find(p => p.id === id);
  if (!confirm(`Eliminare il progetto "${project.name}" e tutte le sue conversazioni?`)) return;

  apiDeleteProject(id)
    .then(() => {
      if (activeProjectID === id)
      {
        activeProjectID = null;
        activeChatID = null;
        conversations = [];
        renderConversationList([], null);
        btnNewConversation.disabled = true;
        displayStartPanel();

        if (conversationsSection)
        {
          conversationsSection.style.display = "none";
        }
      }
      showProjects();
      showAlert("Progetto eliminato", false);
    })
    .catch(() => showAlert("Errore nell'eliminazione del progetto", true));
}