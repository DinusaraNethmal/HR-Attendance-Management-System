import { API_BASE_URL } from './authService'

async function parseResponse(response) {
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      data?.message || 'Unable to complete the attendance request.',
    )
    error.status = response.status
    throw error
  }

  return data
}

async function attendanceRequest(path, token, options = {}) {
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

export async function getTodayAttendance(token) {
  return attendanceRequest('/attendance/today', token)
}

export async function getAttendanceHistory(token, page = 1, limit = 5) {
  return attendanceRequest(
    `/attendance/history?page=${page}&limit=${limit}`,
    token,
  )
}

export async function getAllAttendanceHistory(token) {
  const firstPage = await getAttendanceHistory(token, 1, 100)
  const totalPages = firstPage.pagination?.totalPages || 1

  if (totalPages <= 1) {
    return firstPage.sessions || []
  }

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      getAttendanceHistory(token, index + 2, 100),
    ),
  )

  return [
    ...(firstPage.sessions || []),
    ...remainingPages.flatMap((page) => page.sessions || []),
  ]
}

export async function checkIn(token) {
  return attendanceRequest('/attendance/check-in', token, {
    method: 'POST',
  })
}

export async function checkOut(token) {
  return attendanceRequest('/attendance/check-out', token, {
    method: 'PATCH',
  })
}
