import { useState } from 'react';
import { KeyRound, LogOut, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleLabel } from '../utils/validation';
import { ChangePasswordModal } from './ChangePasswordModal';

export function AppShell({ children }) {
  const { user, logout } = useAuth();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  if (!user) return null;

  const badgeClass =
    user.role === 'SYSTEM_ADMIN'
      ? 'badge badge-admin'
      : user.role === 'STORE_OWNER'
      ? 'badge badge-owner'
      : 'badge badge-user';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <div className="brand-icon">
              <Store size={19} />
            </div>
            <span className="topbar-brand-name">StorePulse</span>
          </div>

          <div className="topbar-actions">
            <div className="user-chip">
              <span className="user-chip-name" title={user.name}>{user.name}</span>
              <span className={badgeClass}>{getRoleLabel(user.role)}</span>
            </div>

            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPasswordModalOpen(true)}>
              <KeyRound size={14} />
              <span>Password</span>
            </button>

            <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">{children}</main>

      <ChangePasswordModal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} />
    </div>
  );
}
