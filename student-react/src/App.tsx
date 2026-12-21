import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { getStudents, searchStudents, type StudentSearch } from './api'
import type { Student } from './models'
import StudentGrades from './StudentGrades'
import './App.css'

const emptySearch: StudentSearch = { code: '', name: '', surname: '' }

function App() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState<StudentSearch>(emptySearch)
  const [selected, setSelected] = useState<Student | null>(null)
  const requestRef = useRef<AbortController | null>(null)

  // Runs a request, cancelling any earlier one still in flight so a slow
  // response can't overwrite a newer result.
  function run(request: (signal: AbortSignal) => Promise<Student[]>) {
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller

    request(controller.signal)
      .then(setStudents)
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
  }

  // Same as run(), but first shows the loading state. Used from event handlers;
  // the initial load doesn't need it because `loading` starts as true.
  function load(request: (signal: AbortSignal) => Promise<Student[]>) {
    setLoading(true)
    setError(null)
    run(request)
  }

  useEffect(() => {
    run(getStudents)
    return () => requestRef.current?.abort()
  }, [])

  function handleSearch(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    load((signal) => searchStudents(search, signal))
  }

  function handleClear() {
    setSearch(emptySearch)
    load(getStudents)
  }

  function updateField(field: keyof StudentSearch, value: string) {
    setSearch((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <main className="students">
      <h1>Students</h1>

      <form className="search" onSubmit={handleSearch}>
        <input
          placeholder="Code"
          value={search.code}
          onChange={(e) => updateField('code', e.target.value)}
        />
        <input
          placeholder="Name"
          value={search.name}
          onChange={(e) => updateField('name', e.target.value)}
        />
        <input
          placeholder="Surname"
          value={search.surname}
          onChange={(e) => updateField('surname', e.target.value)}
        />
        <button type="submit">Search</button>
        <button type="button" onClick={handleClear}>
          Clear
        </button>
      </form>

      {loading && <p>Loading…</p>}
      {error && <p className="error">Failed to load students: {error}</p>}

      {!loading && !error && students.length === 0 && <p>No students found.</p>}

      {!loading && !error && students.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Surname</th>
              <th>Grades</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className={selected?.id === s.id ? 'selected' : undefined}>
                <td>{s.code}</td>
                <td>{s.name}</td>
                <td>{s.surname}</td>
                <td>{s.grades.map((g) => g.value ?? '–').join(', ')}</td>
                <td>
                  <button type="button" onClick={() => setSelected(s)}>
                    Show grades
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selected && (
        <StudentGrades
          key={selected.id}
          student={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  )
}

export default App
