import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { tasksApi } from '../../services/api'
import toast from 'react-hot-toast'
import { formatDate, getDueDateLabel, isOverdue, STATUS_CONFIG, PRIORITY_CONFIG, getInitials } from '../../utils/helpers'
import { CheckSquare, Calendar, Filter, Search, ArrowUpDown } from 'lucide-react'

const TaskRow = ({ task, onStatusChange }) => {
  const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.todo
  const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium
  const overdue = isOverdue(task.dueDate, task.status)

  return (
    <div className="flex items-center gap-3 p-4 hover:bg-ink-700/50 transition-colors rounded-xl group">
      <div className="w-4 h-4 rounded border border-ink-500 flex-shrink-0 flex items-center justify-center cursor-pointer"
        onClick={() => onStatusChange(task._id, task.status === 'done' ? 'todo' : 'done')}>
        {task.status === 'done' && <div className="w-2 h-2 rounded-sm bg-volt" />}
      </div>

      <Link to={`/tasks/${task._id}`} className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${task.status === 'done' ? 'line-through text-ink-500' : 'text-ink-100'}`}>
          {task.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {task.project && (
            <span className="text-xs text-ink-500">
              <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ background: task.project.color }} />
              {task.project.name}
            </span>
          )}
          {task.dueDate && (
            <span className={`text-xs ${overdue ? 'text-red-400' : 'text-ink-500'}`}>
              · {getDueDateLabel(task.dueDate)}
            </span>
          )}
        </div>
      </Link>

      <div className="hidden sm:flex items-center gap-2">
        <span className={`badge ${pc.bg} ${pc.color} ${pc.border} border text-[10px]`}>{pc.label}</span>
        <select
          value={task.status}
          onChange={e => onStatusChange(task._id, e.target.value)}
          className="text-xs bg-ink-700 border border-ink-600 rounded-lg px-2 py-1 text-ink-300"
          onClick={e => e.stopPropagation()}
        >
          {Object.entries(STATUS_CONFIG).map(([v, { label }]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>

      {task.assignee && (
        <div className="w-7 h-7 rounded-full bg-ink-600 flex items-center justify-center text-xs font-bold flex-shrink-0"
          title={task.assignee.name}>
          {getInitials(task.assignee.name)}
        </div>
      )}
    </div>
  )
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')

  useEffect(() => {
    const params = {}
    if (statusFilter) params.status = statusFilter
    if (priorityFilter) params.priority = priorityFilter
    if (search) params.search = search

    tasksApi.getAll(params)
      .then(res => setTasks(res.data.data))
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false))
  }, [statusFilter, priorityFilter, search])

  const handleStatusChange = async (taskId, status) => {
    try {
      const res = await tasksApi.update(taskId, { status })
      setTasks(prev => prev.map(t => t._id === taskId ? res.data.data : t))
    } catch { toast.error('Failed to update') }
  }

  const overdueTasks = tasks.filter(t => isOverdue(t.dueDate, t.status))
  const activeTasks = tasks.filter(t => t.status !== 'done')
  const doneTasks = tasks.filter(t => t.status === 'done')

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-volt border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-50">My Tasks</h1>
        <p className="text-ink-400 text-sm mt-1">{activeTasks.length} active · {doneTasks.length} done</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="input pl-9 py-2"
          />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input w-auto py-2">
          <option value="">All Statuses</option>
          {Object.entries(STATUS_CONFIG).map(([v, { label }]) => <option key={v} value={v}>{label}</option>)}
        </select>
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="input w-auto py-2">
          <option value="">All Priorities</option>
          {Object.entries(PRIORITY_CONFIG).map(([v, { label }]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>

      {/* Overdue section */}
      {overdueTasks.length > 0 && (
        <div className="card border-red-500/20 overflow-hidden">
          <div className="bg-red-500/10 px-4 py-2 border-b border-red-500/20">
            <h2 className="text-sm font-semibold text-red-400">⚠ Overdue ({overdueTasks.length})</h2>
          </div>
          <div className="p-2">
            {overdueTasks.map(t => <TaskRow key={t._id} task={t} onStatusChange={handleStatusChange} />)}
          </div>
        </div>
      )}

      {/* Active tasks */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-ink-700 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-200">Active Tasks ({activeTasks.filter(t => !isOverdue(t.dueDate, t.status)).length})</h2>
        </div>
        {tasks.length === 0 ? (
          <div className="p-12 text-center">
            <CheckSquare size={36} className="text-ink-600 mx-auto mb-3" />
            <p className="text-ink-400">No tasks found</p>
          </div>
        ) : (
          <div className="p-2">
            {activeTasks.filter(t => !isOverdue(t.dueDate, t.status)).map(t => (
              <TaskRow key={t._id} task={t} onStatusChange={handleStatusChange} />
            ))}
            {activeTasks.filter(t => !isOverdue(t.dueDate, t.status)).length === 0 && (
              <p className="text-center text-ink-500 text-sm py-8">All caught up!</p>
            )}
          </div>
        )}
      </div>

      {/* Done tasks */}
      {doneTasks.length > 0 && (
        <div className="card overflow-hidden opacity-70">
          <div className="px-4 py-3 border-b border-ink-700">
            <h2 className="text-sm font-semibold text-ink-400">Completed ({doneTasks.length})</h2>
          </div>
          <div className="p-2">
            {doneTasks.slice(0, 10).map(t => <TaskRow key={t._id} task={t} onStatusChange={handleStatusChange} />)}
          </div>
        </div>
      )}
    </div>
  )
}