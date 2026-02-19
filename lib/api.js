/**
 * API client using base URL from .env (NEXT_PUBLIC_API_URL)
 */
const getBaseUrl = () => {
  return process.env.NEXT_PUBLIC_BASE_URL ?? ''
}

async function request(endpoint, options = {}) {
  const baseUrl = getBaseUrl().replace(/\/$/, '')
  const path = endpoint.replace(/^\//, '')
  // If endpoint is already a full URL, use it; otherwise append to base
  const url =
    path.startsWith('http://') || path.startsWith('https://')
      ? path
      : baseUrl
        ? `${baseUrl}/${path}`
        : `/${path}`
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }
  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    config.body = JSON.stringify(options.body)
  }
  const res = await fetch(url, config)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message ?? data.error ?? 'Request failed')
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export const api = {
  async get(endpoint) {
    return request(endpoint, { method: 'GET' })
  },

  async login(email, password) {
    return request('/auth/authenticate', {
      method: 'POST',
      body: { email, password },
    })
  },

  async googleLogin(idToken, fcmToken) {
    return request('/auth/authenticate/google', {
      method: 'POST',
      body: {
        idToken,
        ...(fcmToken ? { fcmToken } : {}),
      },
    })
  },

  async signup(firstName, lastName, email, password) {
    return request('account/register', {
      method: 'POST',
      body: { firstName, lastName, email, password },
    })
  },
}

export { getBaseUrl, request }
