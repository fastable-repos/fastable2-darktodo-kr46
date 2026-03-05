import { useState, useEffect, useCallback } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: string
}

type Filter = 'all' | 'active' | 'completed'
type Theme = 'light' | 'dark'

// ─── localStorage helpers ─────────────────────────────────────────────────────
const STORAGE_TODOS = 'darkTodo_todos'
const STORAGE_THEME = 'darkTodo_theme'

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_TODOS)
    if (!raw) return []
    return JSON.parse(raw) as Todo[]
  } catch (err) {
    console.error('Failed to load todos from localStorage:', err)
    return []
  }
}

function saveTodos(todos: Todo[]): void {
  try {
    localStorage.setItem(STORAGE_TODOS, JSON.stringify(todos))
  } catch (err) {
    console.error('Failed to save todos to localStorage:', err)
  }
}

function loadTheme(): Theme {
  try {
    const raw = localStorage.getItem(STORAGE_THEME)
    if (raw === 'dark' || raw === 'light') return raw
    return 'light'
  } catch (err) {
    console.error('Failed to load theme from localStorage:', err)
    return 'light'
  }
}

function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_THEME, theme)
  } catch (err) {
    console.error('Failed to save theme to localStorage:', err)
  }
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function SunIcon() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const [filter, setFilter] = useState<Filter>('all')
  const [inputValue, setInputValue] = useState('')

  // Persist todos whenever they change
  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  // Persist theme whenever it changes
  useEffect(() => {
    saveTheme(theme)
  }, [theme])

  // ── Actions ────────────────────────────────────────────────────────────────
  const addTodo = useCallback(() => {
    const text = inputValue.trim()
    if (!text) return
    const newTodo: Todo = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    }
    setTodos(prev => [...prev, newTodo])
    setInputValue('')
  }, [inputValue])

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }, [])

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }, [])

  const clearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(t => !t.completed))
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  // ── Derived state ──────────────────────────────────────────────────────────
  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const activeCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length

  // ── Theme classes ──────────────────────────────────────────────────────────
  const isDark = theme === 'dark'

  const bg = isDark ? 'bg-[#1a1a2e]' : 'bg-[#f0f2f5]'
  const card = isDark ? 'bg-[#16213e]' : 'bg-white'
  const textPrimary = isDark ? 'text-[#e0e0e0]' : 'text-[#2d2d2d]'
  const textMuted = isDark ? 'text-[#8888aa]' : 'text-[#9ca3af]'
  const accent = isDark ? '#7c83fd' : '#5c63d8'
  const borderColor = isDark ? 'border-[#2a2a4e]' : 'border-[#e5e7eb]'
  const inputBg = isDark ? 'bg-[#1e2a45]' : 'bg-[#f9fafb]'
  const inputBorder = isDark ? 'border-[#3a3a5e]' : 'border-[#d1d5db]'
  const inputText = isDark ? 'text-[#e0e0e0]' : 'text-[#2d2d2d]'
  const inputPlaceholder = isDark ? 'placeholder-[#55557a]' : 'placeholder-[#9ca3af]'
  const hoverDeleteBg = isDark ? 'hover:bg-[#2a1a2e]' : 'hover:bg-[#fef2f2]'

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      className={`min-h-screen ${bg} flex items-start justify-center pt-16 pb-16 px-4 transition-colors duration-300`}
      data-theme={theme}
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      <div
        className={`w-full max-w-[480px] ${card} rounded-2xl shadow-xl overflow-hidden transition-colors duration-300`}
      >
        {/* ── Header ── */}
        <header
          className={`flex items-center justify-between px-6 py-5 border-b ${borderColor} transition-colors duration-300`}
        >
          <h1 className={`text-2xl font-bold tracking-tight ${textPrimary}`}>
            DarkTodo
          </h1>
          <button
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              isDark
                ? 'text-[#7c83fd] hover:bg-[#1e2a45]'
                : 'text-[#5c63d8] hover:bg-[#f0f2f5]'
            }`}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
        </header>

        {/* ── Input area ── */}
        <div className={`flex gap-2 px-6 py-4 border-b ${borderColor}`}>
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            placeholder="Add a new task..."
            aria-label="New todo input"
            className={`
              flex-1 ${inputBg} ${inputBorder} border rounded-lg px-4 py-2.5
              ${inputText} ${inputPlaceholder}
              text-sm outline-none transition-all duration-200
              focus:ring-2 focus:border-transparent
            `}
          />
          <button
            onClick={addTodo}
            aria-label="Add todo"
            className="px-4 py-2.5 rounded-lg text-white text-sm font-semibold transition-opacity duration-200 hover:opacity-90 active:opacity-75"
            style={{ backgroundColor: accent }}
          >
            Add
          </button>
        </div>

        {/* ── Filter tabs ── */}
        <div className={`flex gap-1 px-6 py-3 border-b ${borderColor}`}>
          {(['all', 'active', 'completed'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-label={`Filter: ${f}`}
              className={`
                flex-1 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors duration-200
                ${
                  filter === f
                    ? 'text-white'
                    : `${textMuted} ${isDark ? 'hover:bg-[#1e2a45]' : 'hover:bg-[#f3f4f6]'}`
                }
              `}
              style={filter === f ? { backgroundColor: accent } : {}}
            >
              {f}
            </button>
          ))}
        </div>

        {/* ── Todo list ── */}
        <ul aria-label="Todo list">
          {filteredTodos.length === 0 ? (
            <li className={`py-12 text-center ${textMuted} text-sm`}>
              {todos.length === 0
                ? 'No tasks yet — add one above!'
                : filter === 'active'
                ? 'No active tasks!'
                : 'No completed tasks yet.'}
            </li>
          ) : (
            filteredTodos.map(todo => (
              <li
                key={todo.id}
                className={`flex items-center gap-3 px-6 py-3.5 border-b ${borderColor} last:border-b-0 group transition-colors duration-150`}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleTodo(todo.id)}
                  aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
                  className="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200"
                  style={{
                    borderColor: todo.completed ? accent : isDark ? '#55557a' : '#d1d5db',
                    backgroundColor: todo.completed ? accent : 'transparent',
                  }}
                >
                  {todo.completed && (
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M1.5 5L4 7.5L8.5 2.5"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>

                {/* Text */}
                <span
                  className={`flex-1 text-sm transition-colors duration-200 ${
                    todo.completed ? `line-through ${textMuted}` : textPrimary
                  }`}
                >
                  {todo.text}
                </span>

                {/* Delete button */}
                <button
                  onClick={() => deleteTodo(todo.id)}
                  aria-label={`Delete "${todo.text}"`}
                  className={`
                    flex-shrink-0 p-1.5 rounded-md
                    text-[#ef4444] opacity-0 group-hover:opacity-100
                    ${hoverDeleteBg}
                    transition-all duration-200
                  `}
                >
                  <TrashIcon />
                </button>
              </li>
            ))
          )}
        </ul>

        {/* ── Footer ── */}
        {todos.length > 0 && (
          <div
            className={`flex items-center justify-between px-6 py-3 border-t ${borderColor} transition-colors duration-300`}
          >
            <span className={`text-xs ${textMuted}`}>
              {activeCount} {activeCount === 1 ? 'item' : 'items'} left
            </span>
            {completedCount > 0 && (
              <button
                onClick={clearCompleted}
                className={`text-xs ${textMuted} hover:text-[#ef4444] transition-colors duration-200`}
              >
                Clear Completed
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
