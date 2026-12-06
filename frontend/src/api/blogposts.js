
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
            ? 'Blogpost niet gevonden.'
            : `Verzoek mislukt (HTTP ${response.status}).`

    const error = new Error(message)
    error.status = response.status
    throw error
  }

  if (response.status === 204) return null

  return response.json()
}

export function getBlogposts(signal) {
  return request('/api/blogposts', 'GET', null, signal)
}

export function getBlogpostById(id, signal) {
  return request(`/api/blogposts/${id}`, 'GET', null, signal)
}

export function createBlogpost(data) {
  return request('/api/blogposts', 'POST', data)
}

export function updateBlogpost(id, data) {
  return request(`/api/blogposts/${id}`, 'PUT', data)
}

export function deleteBlogpost(id) {
  return request(`/api/blogposts/${id}`, 'DELETE')
}
