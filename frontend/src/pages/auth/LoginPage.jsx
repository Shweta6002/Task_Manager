import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { Zap, Eye, EyeOff, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

return (
  <div className="min-h-screen bg-ink-900 flex noise">

    {/* Left panel */}
    <div className="hidden lg:flex flex-col justify-between w-1/2 bg-ink-800/80 backdrop-blur-xl border-r border-ink-700 p-12 relative overflow-hidden">
      
      <div className="absolute inset-0 bg-gradient-to-br from-volt/10 via-transparent to-azure/10" />

      <div className="relative">
        <div className="flex items-center gap-3 mb-16">
          <div className="w-11 h-11 bg-gradient-to-br from-volt to-volt-300 rounded-xl flex items-center justify-center shadow-lg shadow-volt/20">
            <Zap size={20} className="text-ink-900 fill-ink-900" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-ink-50">TaskFlow</span>
        </div>

        <h1 className="text-5xl font-extrabold leading-tight text-ink-50 mb-6">
          Ship projects<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-volt to-azure">
            faster.
          </span>
        </h1>

        <p className="text-ink-400 text-lg leading-relaxed max-w-md">
          Organize work, assign tasks, and track every project milestone — all in one place.
        </p>
      </div>

      {/* Features */}
      <div className="relative space-y-5">
        {['Role-based access control', 'Real-time task tracking', 'Team collaboration tools'].map((f) => (
          <div key={f} className="flex items-center gap-3 text-ink-300">
            <div className="w-5 h-5 rounded-full bg-volt/20 border border-volt/40 flex items-center justify-center shadow-sm shadow-volt/20">
              <div className="w-2 h-2 rounded-full bg-volt" />
            </div>
            <span className="text-sm tracking-wide">{f}</span>
          </div>
        ))}
      </div>

      <div
        className="absolute bottom-0 right-0 w-64 h-64 opacity-10"
        style={{
          backgroundImage: 'radial-gradient(circle, #c8ff3e 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />
    </div>

    {/* Right panel */}
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="w-full max-w-sm animate-slide-up">

        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-gradient-to-br from-volt to-volt-300 rounded-xl flex items-center justify-center shadow-md shadow-volt/20">
            <Zap size={18} className="text-ink-900 fill-ink-900" />
          </div>
          <span className="text-xl font-extrabold text-ink-50 tracking-tight">TaskFlow</span>
        </div>

        {/* Heading */}
        <h2 className="text-3xl font-extrabold text-ink-50 mb-2 tracking-tight">
          Welcome back
        </h2>
        <p className="text-ink-400 text-sm mb-8">
          Sign in to your workspace
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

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
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                className="w-full my-1  bg-ink-700 text-ink-100 border border-ink-600 rounded-xl px-4 py-2.5 pr-11 text-sm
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

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full text-green-500 flex items-center justify-center gap-2 px-5 py-3 bg-volt text-ink-900 font-semibold rounded-xl
                       hover:bg-volt-200 transition-all duration-200 text-sm
                       shadow-lg shadow-volt/20 hover:shadow-volt/40 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : (
              <>
                Sign In <ArrowRight size={16} />
              </>
            )}
          </button>

        </form>

        {/* Footer */}
        <p className="text-center text-sm text-ink-400 mt-6">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="text-volt font-bold hover:text-volt-200 transition"
          >
            Create one
          </Link>
        </p>

        {/* Demo box */}
        <div className="mt-8 p-4 opacity-50 bg-ink-800/70 backdrop-blur border border-ink-700 rounded-xl shadow-inner">
          <p className="text-xs text-ink-500 font-mono mb-1">DEMO CREDENTIALS</p>
          <p className="text-xs text-ink-300">Email: admin@taskflow.com</p>
          <p className="text-xs text-ink-300">Password: password123</p>
        </div>

      </div>
    </div>
  </div>
)
}