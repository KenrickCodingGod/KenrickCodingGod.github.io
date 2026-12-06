
async function authRequest(path, method = 'GET', data = null) {
  const response = await fetch(path, {
    method,
    credentials: 'include',
    headers: data
      ? { 'Content-Type': 'application/json' }
      : {},
    body: data ? JSON.stringify(data) : undefined,
  })

  const contentType = response.headers.get('content-type') || ''

  const result = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const error = new Error(
      `Verzoek mislukt (HTTP ${response.status})`
    )
    error.status = response.status
    error.details = result
    throw error
  }

  return result
}

// Nieuw account registreren
export function registerUser(email, password) {
  return authRequest('/api/auth/register', 'POST', {
    email,
    password,
  })
}

// Inloggen met Identity
export function loginUser(email, password) {
  return authRequest('/api/auth/login', 'POST', {
    email,
    password,
  })
}

// Controleren wie momenteel is ingelogd
export async function getCurrentUser() {
  try {
    return await authRequest('/api/auth/me')
  } catch (error) {
    if (error.status === 401) {
      return null
    }

    throw error
  }
}

// Uitloggen
export function logoutUser() {
  return authRequest('/api/auth/logout', 'POST')
}
