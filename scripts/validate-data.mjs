// Validates the generated progress data before scripts/sync.mjs writes it.
// Pure: no file system access, so it can be unit-tested with plain objects.

export const TRACKS = ['bench', 'study', 'poc', 'core']
export const TASK_STATES = ['done', 'in-progress', 'free', 'blocked', 'needs-maintainer', 'open']
export const GATE_STATES = ['green', 'red', 'at risk', 'in progress', 'not started']

function fail(message) {
  throw new Error(`invalid data: ${message}`)
}

function labelOf(task, index) {
  const id = typeof task?.id === 'string' && task.id ? ` (${task.id})` : ''
  return `task[${index}]${id}`
}

function refsOf(task, field, label) {
  const value = task[field]
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) fail(`${label}: ${field} must be an array`)
  return value
}

/**
 * @param {unknown} tasks
 * @param {unknown} gates
 * @returns {true}
 */
export function validateData(tasks, gates) {
  if (!Array.isArray(tasks)) fail('tasks must be an array')
  if (!Array.isArray(gates)) fail('gates must be an array')

  const taskIds = new Set()
  for (const [index, task] of tasks.entries()) {
    const label = labelOf(task, index)
    if (!task || typeof task !== 'object') fail(`${label} must be an object`)
    if (typeof task.id !== 'string' || !task.id.trim()) fail(`${label}: id must be a non-empty string`)
    if (typeof task.title !== 'string' || !task.title.trim()) fail(`${label}: title must be a non-empty string`)
    if (taskIds.has(task.id)) fail(`${label}: duplicate task id "${task.id}"`)
    taskIds.add(task.id)
    if (!TRACKS.includes(task.track)) fail(`${label}: unknown track "${task.track}" (expected one of ${TRACKS.join(', ')})`)
    if (!TASK_STATES.includes(task.state)) {
      fail(`${label}: unknown state "${task.state}" (expected one of ${TASK_STATES.join(', ')})`)
    }
    if (!Number.isInteger(task.stage)) fail(`${label}: stage must be an integer (got ${JSON.stringify(task.stage)})`)
  }

  const gateIds = new Set()
  for (const [index, gate] of gates.entries()) {
    const label = typeof gate?.id === 'string' && gate.id ? `gate[${index}] (${gate.id})` : `gate[${index}]`
    if (!gate || typeof gate !== 'object') fail(`${label} must be an object`)
    if (typeof gate.id !== 'string' || !gate.id.trim()) fail(`${label}: id must be a non-empty string`)
    if (gateIds.has(gate.id)) fail(`${label}: duplicate gate id "${gate.id}"`)
    gateIds.add(gate.id)
    if (!GATE_STATES.includes(gate.state)) {
      fail(`${label}: unknown gate state "${gate.state}" (expected one of ${GATE_STATES.join(', ')})`)
    }
  }

  for (const [index, task] of tasks.entries()) {
    const label = labelOf(task, index)
    for (const id of refsOf(task, 'blockedBy', label)) {
      if (!taskIds.has(id)) fail(`${label}: blockedBy references unknown task "${id}"`)
    }
    for (const field of ['gates', 'feeds']) {
      for (const id of refsOf(task, field, label)) {
        if (!gateIds.has(id)) fail(`${label}: ${field} references unknown gate "${id}"`)
      }
    }
  }

  return true
}
