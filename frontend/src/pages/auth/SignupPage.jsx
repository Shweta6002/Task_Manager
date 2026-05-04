import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { Zap, Eye, EyeOff, ArrowRight } from 'lucide-react'

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await signup(form.name, form.email, form.password, form.role)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

return (
  <div className="min-h-screen bg-ink-900 flex items-center justify-center p-8 noise">
    <div className="w-full max-w-sm animate-slide-up">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 bg-gradient-to-br from-volt to-volt-300 rounded-xl flex items-center justify-center shadow-md shadow-volt/20">
          <Zap size={18} className="text-ink-900 fill-ink-900" />
        </div>
        <span className="text-xl font-extrabold text-ink-50 tracking-tight">TaskFlow</span>
      </div>

      {/* Heading */}
      <h2 className="text-3xl font-extrabold text-ink-50 mb-2 tracking-tight">
        Create account
      </h2>
      <p className="text-ink-400 text-sm mb-8">
        Join your team's workspace
      </p>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Name */}
        <div className="space-y-1.5">
          <label className="label">Full Name</label>
          <input
            type="text"
            placeholder="Jane Smith"
            value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            className="w-full my-1 bg-ink-700 text-ink-100 border border-ink-600 rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200 hover:border-ink-500"
            required
          />
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="label">Email</label>
          <input
            type="email"
            placeholder="you@company.com"
            value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
            className="w-full my-1 bg-ink-700 text-ink-100 border border-ink-600 rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200 hover:border-ink-500"
            required
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="label">Password</label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              className="w-full my-1 bg-ink-700 text-ink-100 border border-ink-600 rounded-xl px-4 py-2.5 pr-11 text-sm
                         focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                         transition-all duration-200 hover:border-ink-500"
              required
            />
            <button
              type="button"
              onClick={() => setShowPass(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-volt transition"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Role */}
        <div className="space-y-1.5">
          <label className="label">Role</label>
          <select
            value={form.role}
            onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
            className="w-full my-1 bg-ink-700 text-ink-100 border border-ink-600 rounded-xl px-4 py-2.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-volt/40 focus:border-volt
                       transition-all duration-200 cursor-pointer hover:bg-ink-600 hover:border-ink-500"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-volt text-ink-900 font-semibold rounded-xl
                     hover:bg-volt-200 transition-all duration-200 text-sm
                     shadow-lg shadow-volt/20 hover:shadow-volt/40 disabled:opacity-50"
        >
          {loading ? 'Creating account...' : (
            <>
              Create Account <ArrowRight size={16} />
            </>
          )}
        </button>

      </form>

      {/* Footer */}
      <p className="text-center text-sm text-ink-400 mt-6">
        Already have an account?{' '}
        <Link
          to="/login"
          className="text-volt font-semibold text-green-500 hover:text-volt-200 transition"
        >
          Sign in
        </Link>
      </p>

    </div>
  </div>
)
}