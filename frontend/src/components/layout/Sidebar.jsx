import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getInitials } from '../../utils/helpers'
import {
  LayoutDashboard, FolderKanban, CheckSquare, Users,
  Settings, LogOut, ChevronLeft, ChevronRight, Zap, Menu, X
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/tasks', icon: CheckSquare, label: 'My Tasks' },
]

const adminItems = [
  { to: '/admin/users', icon: Users, label: 'Users' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path) => location.pathname.startsWith(path)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-ink-700 ${collapsed ? 'justify-center px-2' : ''}`}>
        <div className="w-8 h-8 bg-volt rounded-lg flex items-center justify-center flex-shrink-0">
          <Zap size={16} className="text-ink-900 fill-ink-900" />
        </div>
        {!collapsed && (
          <div>
            <span className="text-lg font-extrabold tracking-tight">TaskFlow</span>
            <span className="block text-[10px] text-ink-400 font-mono -mt-0.5 tracking-widest uppercase">Workspace</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group
              ${isActive(to)
                ? 'bg-volt text-ink-900 font-semibold'
                : 'text-ink-300 hover:bg-ink-700 hover:text-ink-100'
              } ${collapsed ? 'justify-center px-2' : ''}`}
            title={collapsed ? label : ''}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="text-sm">{label}</span>}
          </Link>
        ))}

        {user?.role === 'admin' && (
          <>
            {!collapsed && <p className="text-[10px] font-semibold text-ink-500 uppercase tracking-widest px-3 pt-4 pb-1">Admin</p>}
            {adminItems.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150
                  ${isActive(to)
                    ? 'bg-volt text-ink-900 font-semibold'
                    : 'text-ink-300 hover:bg-ink-700 hover:text-ink-100'
                  } ${collapsed ? 'justify-center px-2' : ''}`}
                title={collapsed ? label : ''}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!collapsed && <span className="text-sm">{label}</span>}
              </Link>
            ))}
          </>
        )}
      </nav>

      {/* User & Actions */}
      <div className="p-3 border-t border-ink-700 space-y-1">
        <Link to="/settings" className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-ink-300 hover:bg-ink-700 hover:text-ink-100 transition-all ${collapsed ? 'justify-center' : ''}`}>
          <Settings size={18} />
          {!collapsed && <span className="text-sm">Settings</span>}
        </Link>
        <button onClick={handleLogout} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all ${collapsed ? 'justify-center' : ''}`}>
          <LogOut size={18} />
          {!collapsed && <span className="text-sm">Logout</span>}
        </button>

        {/* Profile */}
        <Link to="/settings" className={`flex items-center gap-3 px-3 py-3 mt-2 rounded-xl bg-ink-700 hover:bg-ink-600 transition-all ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-7 h-7 rounded-lg bg-volt flex items-center justify-center text-ink-900 text-xs font-bold flex-shrink-0">
            {getInitials(user?.name)}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-100 truncate">{user?.name}</p>
              <p className="text-xs text-ink-400 truncate capitalize">{user?.role}</p>
            </div>
          )}
        </Link>
      </div>

      {/* Collapse toggle (desktop) */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="hidden lg:flex absolute -right-3 top-18 bg-zinc-700 w-6 h-6 bg-ink-700 border border-ink-600 rounded-full items-center justify-center text-ink-400 hover:text-ink-100 transition-all"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(o => !o)}
        className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-ink-800 border border-ink-700 rounded-xl flex items-center justify-center"
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile sidebar */}
      <aside className={`lg:hidden fixed left-0 top-0 z-40 h-full w-64 bg-ink-900 border-r border-ink-700 transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="relative h-full"><SidebarContent /></div>
      </aside>

      {/* Desktop sidebar */}
      <aside className={`hidden lg:block relative flex-shrink-0 h-full border-r border-ink-700 bg-ink-900 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
        <SidebarContent />
      </aside>
    </>
  )
}