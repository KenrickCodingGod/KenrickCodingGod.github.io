
async function request(path, method = 'GET', data = null, signal = undefined) {
  const response = await fetch(path, {
    method,
    signal,
    credentials: 'include',
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
  })

  if (!response.ok) {
    const message =
      response.status === 401
        ? 'Je moet eerst inloggen.'
        : response.status === 403
          ? 'Je hebt geen toestemming voor deze actie.'
          : response.status === 404
            ? 'Project niet gevonden.'
            : `Verzoek mislukt (HTTP ${response.status}).`

    const error = new Error(message)
    error.status = response.status
    throw error
  }

  if (response.status === 204) return null

  return response.json()
}

export function getProjects(signal) {
  return request('/api/projects', 'GET', null, signal)
}

export function getProjectById(id, signal) {
  return request(`/api/projects/${id}`, 'GET', null, signal)
}

export function createProject(data) {
  return request('/api/projects', 'POST', data)
}

export function updateProject(id, data) {
  return request(`/api/projects/${id}`, 'PUT', data)
}

export function deleteProject(id) {
  return request(`/api/projects/${id}`, 'DELETE')
}
