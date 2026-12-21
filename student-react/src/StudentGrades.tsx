import { useEffect, useState } from 'react'
import { getGrades } from './api'
import type { Grade, Student } from './models'

interface Props {
  student: Student
  onClose: () => void
}

// Render with key={student.id} so switching students remounts the component
// and starts again from the loading state.
function StudentGrades({ student, onClose }: Props) {
  const [grades, setGrades] = useState<Grade[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    getGrades(student.id, controller.signal)
      .then(setGrades)
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [student.id])

  const values = grades.map((g) => g.value).filter((v): v is number => v !== null)
  const average = values.length
    ? (values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(2)
    : null

  return (
    <section className="grades">
      <header>
        <h2>
          Grades: {student.name} {student.surname} ({student.code})
        </h2>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </header>

      {loading && <p>Loading…</p>}
      {error && <p className="error">Failed to load grades: {error}</p>}
      {!loading && !error && grades.length === 0 && <p>No grades yet.</p>}

      {!loading && !error && grades.length > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Grade</th>
                <th>Date</th>
                <th>Comment</th>
              </tr>
            </thead>
            <tbody>
              {grades.map((g) => (
                <tr key={g.id}>
                  <td>{g.subject?.name ?? `Subject #${g.subjectId}`}</td>
                  <td>{g.value ?? '–'}</td>
                  <td>{g.date ? new Date(g.date).toLocaleDateString() : '–'}</td>
                  <td>{g.comment ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {average && <p className="average">Average: {average}</p>}
        </>
      )}
    </section>
  )
}

export default StudentGrades
