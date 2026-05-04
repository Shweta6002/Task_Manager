import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { tasksApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { formatDate, getDueDateLabel, isOverdue, PRIORITY_CONFIG, STATUS_CONFIG } from '../../utils/helpers'
import {
  LayoutDashboard, CheckSquare, Clock, AlertTriangle,
  FolderKanban, TrendingUp, ArrowRight, Circle
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div className="card p-5 flex items-start gap-4 hover:border-ink-600 transition-colors">
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      <Icon size={18} />
    </div>
    <div>
      <p className="text-3xl font-extrabold text-ink-50">{value ?? '—'}</p>
      <p className="text-xs text-ink-400 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-ink-500 mt-1">{sub}</p>}
    </div>
  </div>
)

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    tasksApi.getDashboardStats()
      .then(res => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const stats = data?.stats
  const pieData = stats ? [
    { name: 'To Do', value: stats.todo, color: '#636378' },
    { name: 'In Progress', value: stats.inProgress, color: '#3d7fff' },
    { name: 'Review', value: stats.review, color: '#a855f7' },
    { name: 'Done', value: stats.done, color: '#c8ff3e' },
  ].filter(d => d.value > 0) : []

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-volt border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-ink-50">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
          <span className="text-volt">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-ink-400 mt-1 text-sm">Here's what's happening across your projects.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Projects" value={stats?.totalProjects} icon={FolderKanban} color="bg-azure/10 text-azure" />
        <StatCard label="Total Tasks" value={stats?.totalTasks} icon={CheckSquare} color="bg-volt/10 text-volt-400" />
        <StatCard label="In Progress" value={stats?.inProgress} icon={TrendingUp} color="bg-azure/10 text-azure" />
        <StatCard label="Overdue" value={stats?.overdue} icon={AlertTriangle} color={stats?.overdue > 0 ? "bg-red-500/10 text-red-400" : "bg-ink-700 text-ink-400"} />
      </div>

      {/* Chart + My Tasks */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pie chart */}
        <div className="card p-6">
          <h2 className="font-bold text-ink-100 mb-4 flex items-center gap-2">
            <Circle size={14} className="text-volt fill-volt" /> Task Breakdown
          </h2>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="transparent" />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a1a28', border: '1px solid #252535', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                    <span className="text-xs text-ink-400">{d.name}</span>
                    <span className="text-xs font-bold text-ink-200 ml-auto">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-40 text-ink-500 text-sm">No tasks yet</div>
          )}
        </div>

        {/* My Tasks */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-ink-100">Assigned to Me</h2>
            <Link to="/tasks" className="text-xs text-volt hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-2">
            {data?.myTasks?.length === 0 && (
              <p className="text-ink-500 text-sm text-center py-8">No tasks assigned to you</p>
            )}
            {data?.myTasks?.map(task => {
              const overdue = isOverdue(task.dueDate, task.status)
              const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.todo
              const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium
              return (
                <Link key={task._id} to={`/tasks/${task._id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-700 transition-colors group">
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${task.status === 'done' ? 'line-through text-ink-500' : 'text-ink-100'}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-ink-500">{task.project?.name}</span>
                      {task.dueDate && (
                        <span className={`text-xs ${overdue ? 'text-red-400' : 'text-ink-500'}`}>
                          · {getDueDateLabel(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className={`badge ${sc.bg} ${sc.color} ${sc.border} border rounded-xl p-1 px-2 text-[10px]`}>{sc.label}</span>
                  <span className={`badge ${pc.bg} ${pc.color} text-[10px]`}>{pc.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* Overdue Tasks */}
      {data?.overdueTasks?.length > 0 && (
        <div className="card p-6 border-red-500/20">
          <h2 className="font-bold text-red-400 mb-4 flex items-center gap-2">
            <AlertTriangle size={16} /> Overdue Tasks ({data.overdueTasks.length})
          </h2>
          <div className="space-y-2">
            {data.overdueTasks.map(task => (
              <Link key={task._id} to={`/tasks/${task._id}`}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/5 border border-red-500/10 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink-100 truncate">{task.title}</p>
                  <p className="text-xs text-ink-500 mt-0.5">{task.project?.name} · Due {formatDate(task.dueDate)}</p>
                </div>
                {task.assignee && (
                  <div className="w-6 h-6 rounded-full bg-ink-600 flex items-center justify-center text-[10px] font-bold">
                    {task.assignee.name[0]}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}