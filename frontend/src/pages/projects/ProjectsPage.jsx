import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { projectsApi } from '../../services/api'
import toast from 'react-hot-toast'
import { formatDate, PROJECT_STATUS_CONFIG, PRIORITY_CONFIG, PROJECT_COLORS } from '../../utils/helpers'
import { Plus, FolderKanban, Users, Calendar, CheckSquare, Trash2, X, AlertTriangle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const ProjectCard = ({ project, onDelete }) => {
  const sc = PROJECT_STATUS_CONFIG[project.status] || PROJECT_STATUS_CONFIG.planning
  const pc = PRIORITY_CONFIG[project.priority] || PRIORITY_CONFIG.medium
  const progress = project.stats?.total > 0
    ? Math.round((project.stats.done / project.stats.total) * 100)
    : 0

  return (
    <div className="card group hover:border-ink-500 transition-all duration-200 task-card-hover overflow-hidden">
      {/* Color stripe */}
      <div className="h-1 w-full" style={{ background: project.color || '#6366f1' }} />

      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 pr-2">
            <Link to={`/projects/${project._id}`}
              className="text-base font-bold text-ink-100 hover:text-volt transition-colors block truncate">
              {project.name}
            </Link>
            <p className="text-xs text-ink-400 mt-0.5 line-clamp-2">{project.description || 'No description'}</p>
          </div>
          <button
            onClick={() => onDelete(project._id)}
            className="opacity-0 group-hover:opacity-100 text-ink-500 hover:text-red-400 transition-all p-1 rounded-lg hover:bg-red-500/10"
          >
            <Trash2 size={14} />
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className={`badge ${sc.bg} ${sc.color} text-[10px] font-semibold`}>{sc.label}</span>
          <span className={`badge ${pc.bg} ${pc.color} text-[10px]`}>{pc.label}</span>
          {project.stats?.overdue > 0 && (
            <span className="badge bg-red-500/10 text-red-400 text-[10px] flex items-center gap-1">
              <AlertTriangle size={9} /> {project.stats.overdue} overdue
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-ink-500 font-mono">{progress}% complete</span>
            <span className="text-[10px] text-ink-500">{project.stats?.done}/{project.stats?.total} tasks</span>
          </div>
          <div className="h-1.5 bg-ink-700 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: project.color || '#c8ff3e' }} />
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-ink-500">
          <span className="flex items-center gap-1.5">
            <CheckSquare size={12} />
            {project.stats?.total || 0} tasks
          </span>
          <span className="flex items-center gap-1.5">
            <Users size={12} />
            {(project.members?.length || 0) + 1} members
          </span>
          {project.dueDate && (
            <span className="flex items-center gap-1.5 ml-auto">
              <Calendar size={12} />
              {formatDate(project.dueDate)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

const CreateProjectModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({
    name: '', description: '', priority: 'medium', status: 'planning',
    color: PROJECT_COLORS[0], dueDate: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await projectsApi.create({ ...form, dueDate: form.dueDate || undefined })
      onCreated(res.data.data)
      toast.success('Project created!')
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }

return (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
    <div className="w-full max-w-md bg-ink-800 border border-ink-700 rounded-2xl p-6 shadow-2xl animate-slide-up">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-ink-100">New Project</h2>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-ink-400 hover:text-ink-100 hover:bg-ink-700 transition"
        >
          <X size={18} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Project Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            Project Name *
          </label>
          <input
            value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm
                       placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200"
            placeholder="My Awesome Project"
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
            placeholder="What's this project about?"
          />
        </div>

        {/* Status + Priority */}
        <div className="grid grid-cols-2 gap-4">
          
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
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="on-hold">On Hold</option>
              <option value="completed">Completed</option>
            </select>
          </div>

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
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

        </div>

        {/* Color Picker */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            Color
          </label>
          <div className="flex gap-2 flex-wrap">
            {PROJECT_COLORS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setForm(p => ({ ...p, color: c }))}
                className={`w-7 h-7 rounded-lg border-2 transition-all duration-200
                  ${form.color === c 
                    ? 'border-ink-100 scale-110 shadow-md' 
                    : 'border-transparent hover:scale-105'
                  }`}
                style={{ background: c }}
              />
            ))}
          </div>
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
            {loading ? 'Creating...' : 'Create Project'}
          </button>
        </div>

      </form>
    </div>
  </div>
)
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('all')
  const { user } = useAuth()

  useEffect(() => {
    projectsApi.getAll()
      .then(res => setProjects(res.data.data))
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this project and all its tasks?')) return
    try {
      await projectsApi.delete(id)
      setProjects(p => p.filter(x => x._id !== id))
      toast.success('Project deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    }
  }

  const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-volt border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-ink-50">Projects</h1>
          <p className="text-ink-400 text-sm mt-1">{projects.length} projects total</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={16} /> New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'planning', 'active', 'on-hold', 'completed'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${filter === f ? 'bg-volt text-ink-900' : 'bg-ink-700 text-ink-300 hover:bg-ink-600'}`}>
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <FolderKanban size={40} className="text-ink-600 mx-auto mb-4" />
          <p className="text-ink-400 font-medium">No projects found</p>
          <p className="text-ink-600 text-sm mt-1">Create your first project to get started</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary mt-4 mx-auto">
            <Plus size={16} /> New Project
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(p => <ProjectCard key={p._id} project={p} onDelete={handleDelete} />)}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreated={(p) => setProjects(prev => [p, ...prev])}
        />
      )}
    </div>
  )
}