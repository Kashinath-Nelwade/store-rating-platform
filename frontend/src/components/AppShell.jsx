import { useState } from 'react';
import { KeyRound, LogOut, Store, LayoutDashboard, Star, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleLabel } from '../utils/validation';
import { ChangePasswordModal } from './ChangePasswordModal';

export function AppShell({ children }) {
  const { user, logout } = useAuth();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const badgeClass =
    user.role === 'SYSTEM_ADMIN' ? 'badge badge-admin'
    : user.role === 'STORE_OWNER' ? 'badge badge-owner'
    : 'badge badge-user';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><Store size={18} /></div>
          <span className="sidebar-logo-name">StorePulse</span>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-label">Navigation</span>
          {user.role === 'SYSTEM_ADMIN' && (
            <div className="sidebar-item active">
              <LayoutDashboard size={17} />
              <span>Dashboard</span>
            </div>
          )}
          {user.role === 'NORMAL_USER' && (
            <div className="sidebar-item active">
              <Store size={17} />
              <span>Stores</span>
            </div>
          )}
          {user.role === 'STORE_OWNER' && (
            <div className="sidebar-item active">
              <Star size={17} />
              <span>My Store</span>
            </div>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name" title={user.name}>{user.name}</div>
              <div className="sidebar-user-role">
                <span className={badgeClass}>{getRoleLabel(user.role)}</span>
              </div>
            </div>
          </div>
          <button type="button" className="sidebar-item" onClick={() => setPasswordModalOpen(true)}>
            <KeyRound size={16} />
            <span>Change password</span>
          </button>
          <button type="button" className="sidebar-item" onClick={logout}>
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <main className="main-container">{children}</main>
      </div>

      <ChangePasswordModal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} />
    </div>
  );
}
