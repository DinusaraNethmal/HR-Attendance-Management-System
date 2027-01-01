import { API_BASE_URL } from './authService'

async function parseResponse(response) {
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      data?.message || 'Unable to load dashboard data.',
    )
    error.status = response.status
    throw error
  }

  return data
}

async function adminRequest(path, token) {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        Authorization: `Bearer ${token}`,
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

export async function getAdminDashboardData(token, month) {
  const employeeResponse = await adminRequest('/employees', token)
  const employees = employeeResponse.employees || []

  const reports = await Promise.all(
    employees.map((employee) =>
      adminRequest(
        `/reports/attendance?employeeId=${employee._id}&month=${encodeURIComponent(month)}`,
        token,
      ),
    ),
  )

  return { employees, reports }
}
