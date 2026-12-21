<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { getGrades } from './api'
import type { Grade, Student } from './models'

// Render with :key="student.id" so switching students remounts the component
// and starts again from the loading state.
const props = defineProps<{ student: Student }>()
const emit = defineEmits<{ close: [] }>()

const grades = ref<Grade[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const controller = new AbortController()

onMounted(async () => {
  try {
    grades.value = await getGrades(props.student.id, controller.signal)
  } catch (err) {
    if (controller.signal.aborted) return
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    if (!controller.signal.aborted) loading.value = false
  }
})

onUnmounted(() => controller.abort())

const average = computed(() => {
  const values = grades.value.map((g) => g.value).filter((v): v is number => v !== null)
  return values.length
    ? (values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(2)
    : null
})

function formatDate(date: string | null) {
  return date ? new Date(date).toLocaleDateString() : '–'
}
</script>

<template>
  <section class="grades">
    <header>
      <h2>Grades: {{ student.name }} {{ student.surname }} ({{ student.code }})</h2>
      <button type="button" @click="emit('close')">Close</button>
    </header>

    <p v-if="loading">Loading…</p>
    <p v-else-if="error" class="error">Failed to load grades: {{ error }}</p>
    <p v-else-if="grades.length === 0">No grades yet.</p>

    <template v-else>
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
          <tr v-for="g in grades" :key="g.id">
            <td>{{ g.subject?.name ?? `Subject #${g.subjectId}` }}</td>
            <td>{{ g.value ?? '–' }}</td>
            <td>{{ formatDate(g.date) }}</td>
            <td>{{ g.comment ?? '' }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="average" class="average">Average: {{ average }}</p>
    </template>
  </section>
</template>

<style scoped>
.grades {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border);
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

h2 {
  margin: 0;
  color: var(--color-heading);
  font-size: 1.2em;
}

table {
  width: 100%;
  border-collapse: collapse;
}

.average {
  margin-top: 12px;
  font-weight: 600;
  color: var(--color-heading);
}

.error {
  color: #d33;
}
</style>
