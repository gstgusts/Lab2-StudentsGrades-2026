import type { Grade, Student } from './models'

const API_URL = 'http://localhost:5242/api'

export interface StudentSearch {
  code?: string
  name?: string
  surname?: string
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { signal })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<T>
}

// GET /api/Students
export function getStudents(signal?: AbortSignal): Promise<Student[]> {
  return get<Student[]>('/Students', signal)
}

// GET /api/Students/Search?code=&name=&surname=  (empty fields are left out)
export function searchStudents(
  search: StudentSearch,
  signal?: AbortSignal,
): Promise<Student[]> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(search)) {
    if (value?.trim()) params.set(key, value.trim())
  }
  return get<Student[]>(`/Students/Search?${params}`, signal)
}

// GET /api/Students/{id}/Grades
export function getGrades(studentId: number, signal?: AbortSignal): Promise<Grade[]> {
  return get<Grade[]>(`/Students/${studentId}/Grades`, signal)
}
