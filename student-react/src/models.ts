// Mirrors the entity classes in Lab2.DataAccess, as serialized (camelCase) by Lab4.WebApi.

export interface Subject {
  id: number
  name: string
  description: string | null
}

export interface Grade {
  id: number
  value: number | null
  comment: string | null
  subject: Subject | null
  date: string | null // ISO 8601 date string
  studentId: number
  subjectId: number
}

export interface Student {
  id: number
  name: string
  surname: string
  code: string
  grades: Grade[]
}
