<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { getStudents, searchStudents, type StudentSearch } from './api'
import type { Student } from './models'
import StudentGrades from './StudentGrades.vue'

const students = ref<Student[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const search = reactive<StudentSearch>({ code: '', name: '', surname: '' })
const selected = ref<Student | null>(null)

let currentRequest: AbortController | null = null

// Runs a request, cancelling any earlier one still in flight so a slow
// response can't overwrite a newer result.
async function load(request: (signal: AbortSignal) => Promise<Student[]>) {
  currentRequest?.abort()
  const controller = new AbortController()
  currentRequest = controller

  loading.value = true
  error.value = null

  try {
    students.value = await request(controller.signal)
  } catch (err) {
    if (controller.signal.aborted) return
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    if (!controller.signal.aborted) loading.value = false
  }
}

function handleSearch() {
  load((signal) => searchStudents({ ...search }, signal))
}

function handleClear() {
  Object.assign(search, { code: '', name: '', surname: '' })
  load(getStudents)
}

onMounted(() => load(getStudents))
onUnmounted(() => currentRequest?.abort())
</script>

<template>
  <main class="students">
    <h1>Students</h1>

    <form class="search" @submit.prevent="handleSearch">
      <input v-model="search.code" placeholder="Code" />
      <input v-model="search.name" placeholder="Name" />
      <input v-model="search.surname" placeholder="Surname" />
      <button type="submit">Search</button>
      <button type="button" @click="handleClear">Clear</button>
    </form>

    <p v-if="loading">Loading…</p>
    <p v-else-if="error" class="error">Failed to load students: {{ error }}</p>
    <p v-else-if="students.length === 0">No students found.</p>

    <table v-else>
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
        <tr
          v-for="s in students"
          :key="s.id"
          :class="{ selected: selected?.id === s.id }"
        >
          <td>{{ s.code }}</td>
          <td>{{ s.name }}</td>
          <td>{{ s.surname }}</td>
          <td>{{ s.grades.map((g) => g.value ?? '–').join(', ') }}</td>
          <td>
            <button type="button" @click="selected = s">Show grades</button>
          </td>
        </tr>
      </tbody>
    </table>

    <StudentGrades
      v-if="selected"
      :key="selected.id"
      :student="selected"
      @close="selected = null"
    />
  </main>
</template>

<style scoped>
.students {
  padding: 32px;
  text-align: left;
}

h1 {
  color: var(--color-heading);
  margin: 0 0 24px;
}

.search {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.search input {
  flex: 1 1 140px;
  padding: 6px 10px;
  font: inherit;
  color: var(--color-text);
  background: var(--color-background);
  border: 1px solid var(--color-border-hover);
  border-radius: 6px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

tr.selected td {
  background: var(--accent-bg);
}

.error {
  color: #d33;
}
</style>
