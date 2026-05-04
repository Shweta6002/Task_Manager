import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { projectsApi, tasksApi, usersApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { formatDate, getDueDateLabel, isOverdue, STATUS_CONFIG, PRIORITY_CONFIG, getInitials } from '../../utils/helpers'
import {
  ArrowLeft, Plus, Users, Calendar, Trash2, X, UserPlus,
  GripVertical, AlertCircle, CheckCircle2, Clock, RotateCcw
} from 'lucide-react'

const COLUMNS = [
  { id: 'todo', label: 'To Do', icon: Clock },
  { id: 'in-progress', label: 'In Progress', icon: RotateCcw },
  { id: 'review', label: 'Review', icon: AlertCircle },
  { id: 'done', label: 'Done', icon: CheckCircle2 },
]

const TaskCard = ({ task, onStatusChange, onDelete }) => {
  const sc = STATUS_CONFIG[task.status]
  const pc = PRIORITY_CONFIG[task.priority]
  const overdue = isOverdue(task.dueDate, task.status)

  return (
    <Link to={`/tasks/${task._id}`}
      className="block card p-4 mb-2 task-card-hover cursor-pointer group hover:border-ink-500">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className={`text-sm font-medium leading-tight ${task.status === 'done' ? 'line-through text-ink-500' : 'text-ink-100'}`}>
          {task.title}
        </p>
        <button onClick={(e) => { e.preventDefault(); onDelete(task._id) }}
          className="opacity-0 group-hover:opacity-100 text-ink-500 hover:text-red-400 flex-shrink-0 transition-all">
          <Trash2 size={12} />
        </button>
      </div>

      <div className="flex items-center gap-1.5 mb-3">
        <span className={`badge ${pc.bg} ${pc.color} text-[10px]`}>{pc.label}</span>
        {overdue && <span className="badge bg-red-500/10 text-red-400 text-[10px]">Overdue</span>}
      </div>

      {task.dueDate && (
        <p className={`text-xs mb-2 flex items-center gap-1 ${overdue ? 'text-red-400' : 'text-ink-500'}`}>
          <Calendar size={11} /> {getDueDateLabel(task.dueDate)}
        </p>
      )}

      <div className="flex items-center justify-between">
        {task.assignee ? (
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-volt/20 border border-volt/30 flex items-center justify-center text-[9px] font-bold text-volt">
              {getInitials(task.assignee.name)}
            </div>
            <span className="text-[11px] text-ink-400">{task.assignee.name.split(' ')[0]}</span>
          </div>
        ) : <div />}

        <select
          value={task.status}
          onClick={e => e.preventDefault()}
          onChange={e => { e.preventDefault(); onStatusChange(task._id, e.target.value) }}
          className="text-[10px] bg-ink-700 border border-ink-600 rounded-lg px-2 py-1 text-ink-300 cursor-pointer"
        >
          {Object.entries(STATUS_CONFIG).map(([val, { label }]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>
    </Link>
  )
}

const CreateTaskModal = ({ projectId, projectMembers, onClose, onCreated }) => {
  const { user } = useAuth()
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', status: 'todo', assignee: '', dueDate: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await tasksApi.create({
        ...form,
        project: projectId,
        assignee: form.assignee || undefined,
        dueDate: form.dueDate || undefined
      })
      onCreated(res.data.data)
      toast.success('Task created!')
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task')
    } finally { setLoading(false) }
  }

  const allMembers = projectMembers || []

return (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
    <div className="w-full max-w-md bg-ink-800 border border-ink-700 rounded-2xl p-6 shadow-2xl animate-slide-up">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-ink-100">New Task</h2>
        <button 
          onClick={onClose} 
          className="p-1.5 rounded-lg text-ink-400 hover:text-ink-100 hover:bg-ink-700 transition"
        >
          <X size={18} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            Title *
          </label>
          <input
            value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm 
                       placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200"
            placeholder="Task title"
            required
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            Description
          </label>
          <textarea
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm 
                       placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200 resize-none h-24"
            placeholder="Optional description..."
          />
        </div>

        {/* Priority + Status */}
        <div className="grid grid-cols-2 gap-4">
          
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
              Priority
            </label>
            <select
              value={form.priority}
              onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
              className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm 
                         focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                         transition-all duration-200 cursor-pointer hover:bg-ink-600"
            >
              {Object.entries(PRIORITY_CONFIG).map(([v, { label }]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
              Status
            </label>
            <select
              value={form.status}
              onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
              className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm 
                         focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                         transition-all duration-200 cursor-pointer hover:bg-ink-600"
            >
              {Object.entries(STATUS_CONFIG).map(([v, { label }]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Assign */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            Assign To
          </label>
          <select
            value={form.assignee}
            onChange={e => setForm(p => ({ ...p, assignee: e.target.value }))}
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm 
                       focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200 cursor-pointer hover:bg-ink-600"
          >
            <option value="">Unassigned</option>
            {allMembers.map(m => (
              <option key={m.user?._id || m._id} value={m.user?._id || m._id}>
                {m.user?.name || m.name}
              </option>
            ))}
          </select>
        </div>

        {/* Due Date */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            Due Date
          </label>
          <input
            type="date"
            value={form.dueDate}
            onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))}
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm 
                       focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-ink-600 text-ink-300 font-medium
                       hover:bg-ink-700 hover:text-ink-100 transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-volt text-ink-900 font-semibold
                       hover:bg-volt-200 transition disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Task'}
          </button>
        </div>

      </form>
    </div>
  </div>
)
}

const AddMemberModal = ({ projectId, onClose, onAdded }) => {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('member')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await projectsApi.addMember(projectId, { email, role })
      onAdded(res.data.data)
      toast.success('Member added!')
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member')
    } finally { setLoading(false) }
  }

return (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
    <div className="w-full max-w-sm bg-ink-800 border border-ink-700 rounded-2xl p-6 shadow-2xl animate-slide-up">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-ink-100">Add Member</h2>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-ink-400 hover:text-ink-100 hover:bg-ink-700 transition"
        >
          <X size={18} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            User Email
          </label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm
                       placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200"
            placeholder="member@company.com"
            required
          />
        </div>

        {/* Role */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            Role in Project
          </label>
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200 cursor-pointer hover:bg-ink-600"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-ink-600 text-ink-300 font-medium
                       hover:bg-ink-700 hover:text-ink-100 transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-volt text-ink-900 font-semibold
                       hover:bg-volt-200 transition disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Add Member'}
          </button>
        </div>

      </form>
    </div>
  </div>
)
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateTask, setShowCreateTask] = useState(false)
  const [showAddMember, setShowAddMember] = useState(false)

  useEffect(() => {
    Promise.all([projectsApi.getOne(id), tasksApi.getAll({ project: id })])
      .then(([pRes, tRes]) => {
        setProject(pRes.data.data)
        setTasks(tRes.data.data)
      })
      .catch(() => toast.error('Failed to load project'))
      .finally(() => setLoading(false))
  }, [id])

  const handleStatusChange = async (taskId, status) => {
    try {
      const res = await tasksApi.update(taskId, { status })
      setTasks(prev => prev.map(t => t._id === taskId ? res.data.data : t))
    } catch { toast.error('Failed to update status') }
  }

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return
    try {
      await tasksApi.delete(taskId)
      setTasks(prev => prev.filter(t => t._id !== taskId))
      toast.success('Task deleted')
    } catch { toast.error('Failed to delete task') }
  }

  const getColumnTasks = (status) => tasks.filter(t => t.status === status)

  const allMembers = project ? [
    { user: project.owner, role: 'owner' },
    ...project.members
  ] : []

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-volt border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!project) return <div className="text-center text-ink-400 py-16">Project not found</div>

  const isOwner = project.owner?._id === user?._id || project.owner === user?._id
  const isAdmin = user?.role === 'admin'
  const canManage = isOwner || isAdmin

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <Link to="/projects" className="btn-ghost mb-4 inline-flex text-sm">
          <ArrowLeft size={15} /> Projects
        </Link>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-3 h-3 rounded-full" style={{ background: project.color }} />
              <h1 className="text-3xl font-extrabold text-ink-50">{project.name}</h1>
            </div>
            {project.description && <p className="text-ink-400 text-sm mt-1">{project.description}</p>}
          </div>
          <div className="flex gap-2">
            {canManage && (
              <button onClick={() => setShowAddMember(true)} className="btn-secondary">
                <UserPlus size={15} /> Add Member
              </button>
            )}
            <button onClick={() => setShowCreateTask(true)} className="btn-primary">
              <Plus size={15} /> Add Task
            </button>
          </div>
        </div>

        {/* Project meta */}
        <div className="flex items-center gap-6 mt-4 text-sm text-ink-400 flex-wrap">
          {project.dueDate && (
            <span className="flex items-center gap-1.5"><Calendar size={14} /> Due {formatDate(project.dueDate)}</span>
          )}
          <span className="flex items-center gap-1.5"><Users size={14} /> {allMembers.length} members</span>
          <div className="flex items-center gap-1">
            {allMembers.slice(0, 5).map((m, i) => (
              <div key={i} title={m.user?.name}
                className="w-7 h-7 rounded-full bg-ink-600 border-2 border-ink-900 flex items-center justify-center text-[10px] font-bold -ml-1 first:ml-0">
                {getInitials(m.user?.name)}
              </div>
            ))}
            {allMembers.length > 5 && <span className="text-xs ml-1">+{allMembers.length - 5}</span>}
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 overflow-x-auto">
        {COLUMNS.map(col => {
          const colTasks = getColumnTasks(col.id)
          const sc = STATUS_CONFIG[col.id]
          return (
            <div key={col.id} className="min-w-[260px]">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <col.icon size={14} className={sc.color} />
                  <h3 className="text-sm font-semibold text-ink-200">{col.label}</h3>
                  <span className="badge bg-ink-700 text-ink-400 text-[10px]">{colTasks.length}</span>
                </div>
                <button onClick={() => setShowCreateTask(true)}
                  className="text-ink-600 hover:text-volt transition-colors">
                  <Plus size={14} />
                </button>
              </div>
              <div className="min-h-[120px] bg-ink-800/40 rounded-2xl p-2 border border-ink-700/50">
                {colTasks.map(task => (
                  <TaskCard key={task._id} task={task}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDeleteTask} />
                ))}
                {colTasks.length === 0 && (
                  <div className="flex items-center justify-center h-20 text-ink-600 text-xs">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {showCreateTask && (
        <CreateTaskModal
          projectId={id}
          projectMembers={allMembers}
          onClose={() => setShowCreateTask(false)}
          onCreated={(t) => setTasks(prev => [t, ...prev])}
        />
      )}

      {showAddMember && (
        <AddMemberModal
          projectId={id}
          onClose={() => setShowAddMember(false)}
          onAdded={(p) => setProject(p)}
        />
      )}
    </div>
  )
}