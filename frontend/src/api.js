const KEY = 'session'
export const loadSession = () => JSON.parse(localStorage.getItem(KEY) || 'null')
export const saveSession = (s) => (s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY))

async function send(path, { method = 'GET', body, token } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw Object.assign(new Error('No connection to the server.'), { fields: {} })
  }
  const data = await response.json().catch(() => ({}))
  if (response.ok) return data
  // Django answers {detail: "..."} for general errors and {field: ["..."]} for form errors.
  const fields = response.status === 400 ? Object.fromEntries(Object.entries(data).map(([k, v]) => [k, [v].flat().join(' ')])) : {}
  const message = response.status === 429 ? 'Too many tries. Wait a minute and try again.' : data.detail || 'Something went wrong. Please try again.'
  throw Object.assign(new Error(message), { status: response.status, fields })
}

export const post = (path, body) => send(path, { method: 'POST', body })

/** For private pages: adds the login, and renews it once when it has expired. */
export async function getPrivate(path) {
  const session = loadSession()
  try {
    return await send(path, { token: session?.access })
  } catch (error) {
    if (error.status !== 401 || !session) throw error
    const { access } = await post('/refresh/', { refresh: session.refresh })
    saveSession({ ...session, access })
    return send(path, { token: access })
  }
}
