function processServerResponse(response)
{
  if (!response.ok)
  {
    return response.json().then(errorPayload =>
    {
      const errorMsg = errorPayload.error || "Operazione non completata dal server";
      const customErr = new Error(errorMsg);
      customErr.data = errorPayload; 
      throw customErr;
    });
  }

  if (response.status === 204)
  {
    return;
  }

  return response.json();
}


function apiGetProjects()
{
  return fetch("/api/projects")
    .then(processServerResponse);
}

function apiCreateProject(name, description)
{
  return fetch("/api/projects",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description })
  }).then(processServerResponse);
}

function apiUpdateProject(id, name, description)
{
  return fetch(`/api/projects/${id}`,
  {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description })
  }).then(processServerResponse);
}

function apiDeleteProject(id)
{
  return fetch(`/api/projects/${id}`,
  {
    method: "DELETE"
  }).then(processServerResponse); 
}


function apiGetConversations(projectId)
{
  return fetch(`/api/projects/${projectId}/conversations`)
    .then(processServerResponse);
}

function apiCreateConversation(projectId, topic)
{
  return fetch(`/api/projects/${projectId}/conversations`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic })
  }).then(processServerResponse);
}


function apiGetMessages(conversationId)
{
  return fetch(`/api/conversations/${conversationId}/messages`)
    .then(processServerResponse);
}

function apiSendMessage(conversationId, content)
{
  return fetch(`/api/conversations/${conversationId}/messages`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content })
  }).then(processServerResponse);
}