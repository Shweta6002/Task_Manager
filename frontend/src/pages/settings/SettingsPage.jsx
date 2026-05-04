import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { getInitials } from '../../utils/helpers'
import { User, Lock, Save } from 'lucide-react'

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', avatar: user?.avatar || '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.put('/auth/profile', form)
      updateUser(res.data.user)
      toast.success('Profile updated!')
    } catch { toast.error('Update failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-ink-50">Settings</h1>
        <p className="text-ink-400 text-sm mt-1">Manage your account preferences</p>
      </div>

      {/* Profile */}
      <div className="card p-6">
        <h2 className="font-bold text-ink-100 mb-5 flex items-center gap-2">
          <User size={16} className="text-ink-400" /> Profile
        </h2>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-volt/20 border border-volt/30 flex items-center justify-center text-2xl font-extrabold text-volt">
            {getInitials(user?.name)}
          </div>
          <div>
            <p className="font-semibold text-ink-100">{user?.name}</p>
            <p className="text-sm text-ink-400">{user?.email}</p>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mt-1 inline-block
              ${user?.role === 'admin' ? 'bg-volt/10 text-volt' : 'bg-azure/10 text-azure'}`}>
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Display Name</label>
            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              className="input" placeholder="Your name" required />
          </div>
          <div>
            <label className="label">Avatar URL (optional)</label>
            <input value={form.avatar} onChange={e => setForm(p => ({ ...p, avatar: e.target.value }))}
              className="input" placeholder="https://..." />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            <Save size={15} /> {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Account info */}
      <div className="card p-6">
        <h2 className="font-bold text-ink-100 mb-4 flex items-center gap-2">
          <Lock size={16} className="text-ink-400" /> Account
        </h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-ink-700">
            <span className="text-ink-400">Email</span>
            <span className="text-ink-200 font-mono">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-ink-700">
            <span className="text-ink-400">Role</span>
            <span className="text-ink-200 capitalize">{user?.role}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-ink-400">User ID</span>
            <span className="text-ink-500 font-mono text-xs">{user?._id}</span>
          </div>
        </div>
      </div>
    </div>
  )
}