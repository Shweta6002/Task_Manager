import { useState, useEffect } from 'react'
import { usersApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { formatDate, getInitials } from '../../utils/helpers'
import { Users, Shield, Trash2, Search } from 'lucide-react'

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    usersApi.getAll()
      .then(res => setUsers(res.data.data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }, [])

  const handleRoleChange = async (userId, role) => {
    try {
      const res = await usersApi.updateRole(userId, role)
      setUsers(prev => prev.map(u => u._id === userId ? res.data.data : u))
      toast.success('Role updated')
    } catch { toast.error('Failed to update role') }
  }

  const handleDelete = async (userId) => {
    if (!confirm('Delete this user?')) return
    try {
      await usersApi.delete(userId)
      setUsers(prev => prev.filter(u => u._id !== userId))
      toast.success('User deleted')
    } catch { toast.error('Delete failed') }
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-volt border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-ink-50 flex items-center gap-3">
            <Shield size={28} className="text-volt" /> User Management
          </h1>
          <p className="text-ink-400 text-sm mt-1">{users.length} registered users</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="card p-4">
          <p className="text-2xl font-extrabold text-ink-50">{users.length}</p>
          <p className="text-xs text-ink-400 mt-0.5">Total Users</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-extrabold text-volt">{users.filter(u => u.role === 'admin').length}</p>
          <p className="text-xs text-ink-400 mt-0.5">Admins</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-extrabold text-azure">{users.filter(u => u.role === 'member').length}</p>
          <p className="text-xs text-ink-400 mt-0.5">Members</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search users by name or email..."
          className="input pl-9"
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-ink-700 bg-ink-800/80">
                <th className="text-left px-5 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">User</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Email</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Role</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Joined</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-ink-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/50">
              {filtered.map(u => (
                <tr key={u._id} className="hover:bg-ink-700/30 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-ink-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {getInitials(u.name)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink-100">{u.name}</p>
                        {u._id === currentUser._id && (
                          <span className="text-[10px] text-volt font-semibold">You</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-ink-400">{u.email}</td>
                  <td className="px-5 py-3">
                    <select
                      value={u.role}
                      disabled={u._id === currentUser._id}
                      onChange={e => handleRoleChange(u._id, e.target.value)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border font-semibold transition-colors
                        ${u.role === 'admin'
                          ? 'bg-volt/10 text-volt border-volt/30'
                          : 'bg-azure/10 text-azure border-azure/30'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-5 py-3 text-sm text-ink-500">{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-3 text-right">
                    {u._id !== currentUser._id && (
                      <button
                        onClick={() => handleDelete(u._id)}
                        className="text-ink-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <Users size={32} className="text-ink-600 mx-auto mb-3" />
              <p className="text-ink-400 text-sm">No users found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}