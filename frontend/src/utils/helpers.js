import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns'

export const formatDate = (date) => {
  if (!date) return '—'
  return format(new Date(date), 'MMM d, yyyy')
}

export const formatRelative = (date) => {
  if (!date) return '—'
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export const isOverdue = (date, status) => {
  if (!date || status === 'done') return false
  return isPast(new Date(date))
}

export const getDueDateLabel = (date) => {
  if (!date) return null
  const d = new Date(date)
  if (isToday(d)) return 'Due today'
  if (isTomorrow(d)) return 'Due tomorrow'
  if (isPast(d)) return `Overdue · ${format(d, 'MMM d')}`
  return `Due ${format(d, 'MMM d')}`
}

export const PRIORITY_CONFIG = {
  low:      { label: 'Low',      color: 'text-sky-400',   bg: 'bg-sky-500/10',   border: 'border-sky-500/30',   dot: '#38bdf8' },
  medium:   { label: 'Medium',   color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', dot: '#fbbf24' },
  high:     { label: 'High',     color: 'text-orange-400',bg: 'bg-orange-500/10',border: 'border-orange-500/30',dot: '#fb923c' },
  critical: { label: 'Critical', color: 'text-red-400',   bg: 'bg-red-500/10',   border: 'border-red-500/30',   dot: '#f87171' },
}

export const STATUS_CONFIG = {
  'todo':        { label: 'To Do',       color: 'text-ink-400',   bg: 'bg-ink-500/20',    border: 'border-ink-500/30' },
  'in-progress': { label: 'In Progress', color: 'text-azure-400', bg: 'bg-azure-500/10',  border: 'border-azure-500/30' },
  'review':      { label: 'Review',      color: 'text-violet-400',bg: 'bg-violet-500/10', border: 'border-violet-500/30' },
  'done':        { label: 'Done',        color: 'text-volt-400',  bg: 'bg-volt/10',       border: 'border-volt/30' },
}

export const PROJECT_STATUS_CONFIG = {
  planning:  { label: 'Planning',  color: 'text-ink-400',   bg: 'bg-ink-500/20' },
  active:    { label: 'Active',    color: 'text-volt-400',  bg: 'bg-volt/10' },
  'on-hold': { label: 'On Hold',   color: 'text-amber-400', bg: 'bg-amber-500/10' },
  completed: { label: 'Completed', color: 'text-azure-400', bg: 'bg-azure-500/10' },
}

export const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export const PROJECT_COLORS = [
  '#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#22c55e',
  '#3b82f6', '#a855f7', '#f43f5e', '#06b6d4', '#c8ff3e'
]