import { API_BASE_URL } from './authService'

async function parseResponse(response) {
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      data?.message || 'Unable to complete the employee request.',
    )
    error.status = response.status
    throw error
  }

  return data
}

async function employeeRequest(path, token, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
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

export async function getEmployees(token, search = '') {
  const query = search.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : ''

  return employeeRequest(`/employees${query}`, token)
}

export async function createEmployee(token, employee) {
  return employeeRequest('/employees', token, {
    method: 'POST',
    body: JSON.stringify(employee),
  })
}

export async function updateEmployee(token, id, employee) {
  return employeeRequest(`/employees/${id}`, token, {
    method: 'PUT',
    body: JSON.stringify(employee),
  })
}

export async function deactivateEmployee(token, id) {
  return employeeRequest(`/employees/${id}/deactivate`, token, {
    method: 'PATCH',
  })
}

export async function getAttendanceReport(token, employeeId, month) {
  return employeeRequest(
    `/reports/attendance?employeeId=${encodeURIComponent(employeeId)}&month=${encodeURIComponent(month)}`,
    token,
  )
}
