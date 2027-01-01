export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'

async function parseResponse(response) {
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      data?.message || 'Unable to connect to the authentication service.',
    )
    error.status = response.status
    throw error
  }

  return data
}

export async function loginUser({ email, password }) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    return await parseResponse(response)
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Cannot connect to the server. Please check your connection and try again.',
        { cause: error },
      )
    }

    throw error
  }
}

export async function changePassword({
  token,
  currentPassword,
  newPassword,
}) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    })

    return await parseResponse(response)
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Cannot connect to the server. Please check your connection and try again.',
        { cause: error },
      )
    }

    throw error
  }
}
