import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { tasksApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { formatDate, formatRelative, STATUS_CONFIG, PRIORITY_CONFIG, getInitials } from '../../utils/helpers'
import { ArrowLeft, Calendar, Flag, User, MessageSquare, Trash2, Edit2, Check, X } from 'lucide-react'

export default function TaskDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [comment, setComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [form, setForm] = useState({})

  useEffect(() => {
    tasksApi.getOne(id)
      .then(res => {
        setTask(res.data.data)
        setForm({
          title: res.data.data.title,
          description: res.data.data.description || '',
          status: res.data.data.status,
          priority: res.data.data.priority,
          dueDate: res.data.data.dueDate ? res.data.data.dueDate.split('T')[0] : ''
        })
      })
      .catch(() => toast.error('Failed to load task'))
      .finally(() => setLoading(false))
  }, [id])

  const handleSave = async () => {
    try {
      const res = await tasksApi.update(id, form)
      setTask(res.data.data)
      setEditing(false)
      toast.success('Task updated')
    } catch { toast.error('Update failed') }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return
    try {
      await tasksApi.delete(id)
      toast.success('Task deleted')
      navigate(-1)
    } catch { toast.error('Delete failed') }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    setSubmittingComment(true)
    try {
      const res = await tasksApi.addComment(id, { text: comment })
      setTask(prev => ({ ...prev, comments: res.data.data }))
      setComment('')
    } catch { toast.error('Failed to add comment') }
    finally { setSubmittingComment(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-volt border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!task) return <div className="text-center text-ink-400 py-16">Task not found</div>

  const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.todo
  const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium

return (
  <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

    {/* Top Bar */}
    <div className="flex items-center gap-4">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-ink-300 hover:text-ink-100 hover:bg-ink-700 transition text-sm"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="flex items-center gap-2 ml-auto">
        {editing ? (
          <>
            <button
              onClick={() => setEditing(false)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-ink-300 hover:text-ink-100 hover:bg-ink-700 transition text-sm"
            >
              <X size={15} /> Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-volt text-ink-900 font-semibold hover:bg-volt-200 transition text-sm"
            >
              <Check size={15} /> Save
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-ink-600 text-ink-300 hover:bg-ink-700 hover:text-ink-100 transition text-sm"
            >
              <Edit2 size={15} /> Edit
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition text-sm"
            >
              <Trash2 size={15} /> Delete
            </button>
          </>
        )}
      </div>
    </div>

    {/* Main Card */}
    <div className="bg-ink-800 border border-ink-700 rounded-2xl p-6 shadow-sm">

      {/* Title */}
      {editing ? (
        <input
          value={form.title}
          onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
          className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-lg font-semibold mb-5
                     focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt transition"
        />
      ) : (
        <h1 className="text-2xl font-semibold text-ink-50 mb-5 tracking-tight">
          {task.title}
        </h1>
      )}

      {/* Badges */}
      {!editing && (
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sc.bg} ${sc.color} ${sc.border}`}>
            {sc.label}
          </span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${pc.bg} ${pc.color} ${pc.border}`}>
            {pc.label}
          </span>

          {task.project && (
            <Link
              to={`/projects/${task.project._id}`}
              className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-ink-700 text-ink-300 hover:text-volt transition"
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: task.project.color }}
              />
              {task.project.name}
            </Link>
          )}
        </div>
      )}

      {/* Edit Fields */}
      {editing && (
        <div className="grid grid-cols-2 gap-4 mb-6">

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">Status</label>
            <select
              value={form.status}
              onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
              className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-volt/40"
            >
              {Object.entries(STATUS_CONFIG).map(([v, { label }]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">Priority</label>
            <select
              value={form.priority}
              onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
              className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-volt/40"
            >
              {Object.entries(PRIORITY_CONFIG).map(([v, { label }]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
          </div>

          <div className="col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider">Due Date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))}
              className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-volt/40"
            />
          </div>

        </div>
      )}

      {/* Description */}
      <div className="mb-6">
        <label className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-2 block">
          Description
        </label>

        {editing ? (
          <textarea
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-volt/40 resize-none h-32"
          />
        ) : (
          <p className="text-sm text-ink-300 leading-relaxed">
            {task.description || 'No description provided.'}
          </p>
        )}
      </div>

      {/* Meta */}
      {!editing && (
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-ink-700">

          <div>
            <p className="text-xs text-ink-400 mb-1">Assigned To</p>
            {task.assignee ? (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-volt/20 border border-volt/30 flex items-center justify-center text-xs font-bold text-volt">
                  {getInitials(task.assignee.name)}
                </div>
                <span className="text-sm text-ink-200">{task.assignee.name}</span>
              </div>
            ) : (
              <span className="text-sm text-ink-500">Unassigned</span>
            )}
          </div>

          <div>
            <p className="text-xs text-ink-400 mb-1">Due Date</p>
            <p className="text-sm text-ink-200 flex items-center gap-1.5">
              <Calendar size={13} className="text-ink-500" />
              {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
            </p>
          </div>

          <div>
            <p className="text-xs text-ink-400 mb-1">Created By</p>
            <p className="text-sm text-ink-200">{task.createdBy?.name}</p>
          </div>

          <div>
            <p className="text-xs text-ink-400 mb-1">Created</p>
            <p className="text-sm text-ink-200">{formatRelative(task.createdAt)}</p>
          </div>

        </div>
      )}
    </div>

    {/* Comments */}
    <div className="bg-ink-800 border border-ink-700 rounded-2xl p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-ink-100 mb-5 flex items-center gap-2">
        <MessageSquare size={16} className="text-ink-400" />
        Comments ({task.comments?.length || 0})
      </h2>

      {/* Comment Input */}
      <form onSubmit={handleComment} className="flex gap-3 mb-6">
        <div className="w-9 h-9 rounded-full bg-volt/20 border border-volt/30 flex items-center justify-center text-xs font-bold text-volt">
          {getInitials(user?.name)}
        </div>

        <div className="flex-1">
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Add a comment..."
            className="w-full bg-ink-700 border border-ink-600 text-ink-100 rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-volt/40 resize-none h-20 mb-2"
          />
          <button
            type="submit"
            disabled={!comment.trim() || submittingComment}
            className="px-3 py-1.5 rounded-lg bg-volt text-ink-900 text-xs font-semibold hover:bg-volt-200 transition"
          >
            {submittingComment ? 'Posting...' : 'Comment'}
          </button>
        </div>
      </form>

      {/* Comment List */}
      <div className="space-y-4">
        {task.comments?.length === 0 && (
          <p className="text-center text-ink-500 text-sm py-4">
            No comments yet. Start the conversation!
          </p>
        )}

        {task.comments?.map((c, i) => (
          <div key={i} className="flex gap-3 p-3 rounded-xl hover:bg-ink-700/50 transition">

            <div className="w-9 h-9 rounded-full bg-ink-600 flex items-center justify-center text-xs font-semibold text-ink-200">
              {getInitials(c.user?.name)}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-ink-100">
                  {c.user?.name}
                </span>
                <span className="text-xs text-ink-500">
                  {formatRelative(c.createdAt)}
                </span>
              </div>

              <p className="text-sm text-ink-300 leading-relaxed">
                {c.text}
              </p>
            </div>

          </div>
        ))}
      </div>
    </div>

  </div>
)
}