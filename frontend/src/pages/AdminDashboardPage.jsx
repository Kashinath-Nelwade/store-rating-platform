import { useCallback, useEffect, useState } from 'react';
import { Eye, Plus, RotateCcw, Star, Store, Users } from 'lucide-react';
import { ApiError, apiRequest, buildQueryString } from '../api/client';
import { Modal } from '../components/Modal';
import { SortableTable } from '../components/SortableTable';
import { StarRating } from '../components/StarRating';
import {
  getRoleLabel,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('stores');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });

  const [stores, setStores] = useState([]);
  const [storesLoading, setStoresLoading] = useState(true);
  const [storeFilters, setStoreFilters] = useState({
    name: '',
    email: '',
    address: '',
  });
  const [storeSort, setStoreSort] = useState({ by: 'name', order: 'asc' });

  const [users, setUsers] = useState([]);
  const [storeOwners, setStoreOwners] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userFilters, setUserFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: '',
  });
  const [userSort, setUserSort] = useState({ by: 'name', order: 'asc' });

  const [globalError, setGlobalError] = useState(null);
  const [globalSuccess, setGlobalSuccess] = useState(null);

  const [addUserOpen, setAddUserOpen] = useState(false);
  const [addStoreOpen, setAddStoreOpen] = useState(false);
  const [detailsUser, setDetailsUser] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const res = await apiRequest('/admin/dashboard');
      setStats(res);
    } catch (err) {
      setGlobalError(
        err instanceof ApiError ? err.message : 'Failed to load dashboard stats'
      );
    }
  }, []);

  const loadStoreOwners = useCallback(async () => {
    try {
      const res = await apiRequest('/admin/users?role=STORE_OWNER');
      setStoreOwners(res.users);
    } catch {
      // Non-blocking
    }
  }, []);

  const loadStores = useCallback(async () => {
    setStoresLoading(true);
    try {
      const qs = buildQueryString({
        name: storeFilters.name,
        email: storeFilters.email,
        address: storeFilters.address,
        sortBy: storeSort.by,
        sortOrder: storeSort.order,
      });
      const res = await apiRequest(`/admin/stores${qs}`);
      setStores(res.stores);
    } catch (err) {
      setGlobalError(
        err instanceof ApiError ? err.message : 'Failed to load stores'
      );
    } finally {
      setStoresLoading(false);
    }
  }, [storeFilters, storeSort]);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const qs = buildQueryString({
        name: userFilters.name,
        email: userFilters.email,
        address: userFilters.address,
        role: userFilters.role,
        sortBy: userSort.by,
        sortOrder: userSort.order,
      });
      const res = await apiRequest(`/admin/users${qs}`);
      setUsers(res.users);
    } catch (err) {
      setGlobalError(
        err instanceof ApiError ? err.message : 'Failed to load users'
      );
    } finally {
      setUsersLoading(false);
    }
  }, [userFilters, userSort]);

  useEffect(() => {
    loadStats();
    loadStoreOwners();
  }, [loadStats, loadStoreOwners]);

  useEffect(() => {
    const t = setTimeout(loadStores, 200);
    return () => clearTimeout(t);
  }, [loadStores]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const openUserDetails = async (userId) => {
    setDetailsLoading(true);
    setGlobalError(null);
    try {
      const res = await apiRequest(`/admin/users/${userId}`);
      setDetailsUser(res.user);
    } catch (err) {
      setGlobalError(
        err instanceof ApiError ? err.message : 'Failed to load user details'
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const toggleStoreSort = (key) => {
    setStoreSort((prev) =>
      prev.by === key
        ? { by: key, order: prev.order === 'asc' ? 'desc' : 'asc' }
        : { by: key, order: 'asc' }
    );
  };

  const toggleUserSort = (key) => {
    setUserSort((prev) =>
      prev.by === key
        ? { by: key, order: prev.order === 'asc' ? 'desc' : 'asc' }
        : { by: key, order: 'asc' }
    );
  };

  const storeColumns = [
    {
      key: 'name',
      label: 'Name',
      sortKey: 'name',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.name}</div>
          {row.ownerName && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
              Owner: {row.ownerName}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortKey: 'email',
      render: (row) => row.email,
    },
    {
      key: 'address',
      label: 'Address',
      sortKey: 'address',
      render: (row) => (
        <span style={{ color: 'var(--text-muted)' }}>{row.address}</span>
      ),
    },
    {
      key: 'rating',
      label: 'Rating',
      sortKey: 'rating',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Star size={16} fill="#f59e0b" stroke="#f59e0b" />
          <span className="rating-pill">
            {row.totalRatings > 0 ? row.rating.toFixed(2) : 'N/A'}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
            ({row.totalRatings})
          </span>
        </div>
      ),
    },
  ];

  const userColumns = [
    {
      key: 'name',
      label: 'Name',
      sortKey: 'name',
      render: (row) => <span style={{ fontWeight: 600 }}>{row.name}</span>,
    },
    {
      key: 'email',
      label: 'Email',
      sortKey: 'email',
      render: (row) => row.email,
    },
    {
      key: 'address',
      label: 'Address',
      sortKey: 'address',
      render: (row) => (
        <span style={{ color: 'var(--text-muted)' }}>{row.address}</span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortKey: 'role',
      render: (row) => {
        const cls =
          row.role === 'SYSTEM_ADMIN'
            ? 'badge badge-admin'
            : row.role === 'STORE_OWNER'
            ? 'badge badge-owner'
            : 'badge badge-user';
        return <span className={cls}>{getRoleLabel(row.role)}</span>;
      },
    },
    {
      key: 'actions',
      label: 'Details',
      render: (row) => (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => openUserDetails(row.id)}
        >
          <Eye size={14} />
          <span>View</span>
        </button>
      ),
    },
  ];

  const hasStoreFilters = Boolean(
    storeFilters.name || storeFilters.email || storeFilters.address
  );
  const hasUserFilters = Boolean(
    userFilters.name ||
      userFilters.email ||
      userFilters.address ||
      userFilters.role
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Administration</h1>
          <p className="page-description">
            Manage platform users, stores, and monitor overall rating activity.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setAddUserOpen(true)}
          >
            <Plus size={16} />
            <span>Add User</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setAddStoreOpen(true)}
          >
            <Plus size={16} />
            <span>Add Store</span>
          </button>
        </div>
      </div>

      {globalError && <div className="alert alert-error">{globalError}</div>}
      {globalSuccess && (
        <div className="alert alert-success">{globalSuccess}</div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon indigo">
            <Users size={22} />
          </div>
          <div>
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{stats.totalUsers}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <Store size={22} />
          </div>
          <div>
            <div className="stat-label">Total Stores</div>
            <div className="stat-value">{stats.totalStores}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <Star size={22} />
          </div>
          <div>
            <div className="stat-label">Total Submitted Ratings</div>
            <div className="stat-value">{stats.totalRatings}</div>
          </div>
        </div>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'stores' ? 'active' : ''}`}
          onClick={() => setActiveTab('stores')}
        >
          <Store size={16} />
          <span>Stores ({stores.length})</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={16} />
          <span>Users ({users.length})</span>
        </button>
      </div>

      {activeTab === 'stores' && (
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Registered Stores</h2>
            {hasStoreFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setStoreFilters({ name: '', email: '', address: '' })
                }
              >
                <RotateCcw size={14} />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          <div className="filters-bar">
            <div>
              <label className="form-label" htmlFor="admin-store-name">
                Filter by Name
              </label>
              <input
                id="admin-store-name"
                type="text"
                className="input"
                value={storeFilters.name}
                onChange={(e) =>
                  setStoreFilters((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Store name..."
              />
            </div>
            <div>
              <label className="form-label" htmlFor="admin-store-email">
                Filter by Email
              </label>
              <input
                id="admin-store-email"
                type="text"
                className="input"
                value={storeFilters.email}
                onChange={(e) =>
                  setStoreFilters((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="Store email..."
              />
            </div>
            <div>
              <label className="form-label" htmlFor="admin-store-address">
                Filter by Address
              </label>
              <input
                id="admin-store-address"
                type="text"
                className="input"
                value={storeFilters.address}
                onChange={(e) =>
                  setStoreFilters((f) => ({ ...f, address: e.target.value }))
                }
                placeholder="City, street..."
              />
            </div>
          </div>

          <SortableTable
            columns={storeColumns}
            rows={stores}
            rowKey={(row) => row.id}
            sortBy={storeSort.by}
            sortOrder={storeSort.order}
            onSortChange={toggleStoreSort}
            loading={storesLoading}
            emptyMessage="No stores found matching your filters."
          />
        </div>
      )}

      {activeTab === 'users' && (
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Platform Users</h2>
            {hasUserFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setUserFilters({ name: '', email: '', address: '', role: '' })
                }
              >
                <RotateCcw size={14} />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          <div className="filters-bar">
            <div>
              <label className="form-label" htmlFor="admin-user-name">
                Filter by Name
              </label>
              <input
                id="admin-user-name"
                type="text"
                className="input"
                value={userFilters.name}
                onChange={(e) =>
                  setUserFilters((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="User name..."
              />
            </div>
            <div>
              <label className="form-label" htmlFor="admin-user-email">
                Filter by Email
              </label>
              <input
                id="admin-user-email"
                type="text"
                className="input"
                value={userFilters.email}
                onChange={(e) =>
                  setUserFilters((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="User email..."
              />
            </div>
            <div>
              <label className="form-label" htmlFor="admin-user-address">
                Filter by Address
              </label>
              <input
                id="admin-user-address"
                type="text"
                className="input"
                value={userFilters.address}
                onChange={(e) =>
                  setUserFilters((f) => ({ ...f, address: e.target.value }))
                }
                placeholder="User address..."
              />
            </div>
            <div>
              <label className="form-label" htmlFor="admin-user-role">
                Filter by Role
              </label>
              <select
                id="admin-user-role"
                className="select"
                value={userFilters.role}
                onChange={(e) =>
                  setUserFilters((f) => ({ ...f, role: e.target.value }))
                }
              >
                <option value="">All Roles</option>
                <option value="NORMAL_USER">Normal User</option>
                <option value="SYSTEM_ADMIN">System Administrator</option>
                <option value="STORE_OWNER">Store Owner</option>
              </select>
            </div>
          </div>

          <SortableTable
            columns={userColumns}
            rows={users}
            rowKey={(row) => row.id}
            sortBy={userSort.by}
            sortOrder={userSort.order}
            onSortChange={toggleUserSort}
            loading={usersLoading}
            emptyMessage="No users found matching your filters."
          />
        </div>
      )}

      <AddUserModal
        open={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onCreated={(created) => {
          setGlobalSuccess(
            `Added user "${created.name}" (${getRoleLabel(created.role)}).`
          );
          setGlobalError(null);
          loadStats();
          loadUsers();
          if (created.role === 'STORE_OWNER') {
            loadStoreOwners();
          }
        }}
      />

      <AddStoreModal
        open={addStoreOpen}
        storeOwners={storeOwners}
        onClose={() => setAddStoreOpen(false)}
        onCreated={(created) => {
          setGlobalSuccess(`Added store "${created.name}".`);
          setGlobalError(null);
          loadStats();
          loadStores();
          loadUsers();
          loadStoreOwners();
        }}
      />

      <Modal
        open={Boolean(detailsUser) || detailsLoading}
        title="User Details"
        onClose={() => setDetailsUser(null)}
      >
        {detailsLoading && !detailsUser ? (
          <p>Loading user details...</p>
        ) : detailsUser ? (
          <div>
            <div className="details-grid">
              <div className="details-label">Name</div>
              <div style={{ fontWeight: 600 }}>{detailsUser.name}</div>

              <div className="details-label">Email</div>
              <div>{detailsUser.email}</div>

              <div className="details-label">Address</div>
              <div>{detailsUser.address}</div>

              <div className="details-label">Role</div>
              <div>
                <span
                  className={
                    detailsUser.role === 'SYSTEM_ADMIN'
                      ? 'badge badge-admin'
                      : detailsUser.role === 'STORE_OWNER'
                      ? 'badge badge-owner'
                      : 'badge badge-user'
                  }
                >
                  {getRoleLabel(detailsUser.role)}
                </span>
              </div>

              {detailsUser.role === 'STORE_OWNER' && (
                <>
                  <div className="details-label">Store Rating</div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <StarRating value={detailsUser.rating ?? 0} size={17} />
                    <span className="rating-pill">
                      {(detailsUser.totalRatings ?? 0) > 0
                        ? `${(detailsUser.rating ?? 0).toFixed(2)} / 5`
                        : 'No ratings yet'}
                    </span>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-light)',
                      }}
                    >
                      ({detailsUser.totalRatings ?? 0} reviews)
                    </span>
                  </div>
                </>
              )}
            </div>

            {detailsUser.role === 'STORE_OWNER' && (
              <div style={{ marginTop: '1.25rem' }}>
                <h4
                  style={{
                    margin: '0 0 0.6rem',
                    fontSize: '0.92rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  Owned Stores ({detailsUser.stores.length})
                </h4>
                {detailsUser.stores.length === 0 ? (
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-light)' }}>
                    No store assigned to this owner yet.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.6rem' }}>
                    {detailsUser.stores.map((s) => (
                      <div
                        key={s.id}
                        style={{
                          padding: '0.75rem',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--surface-subtle)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {s.address}
                        </div>
                        <div
                          style={{
                            fontSize: '0.82rem',
                            marginTop: '0.3rem',
                            fontWeight: 600,
                          }}
                        >
                          Rating:{' '}
                          {s.totalRatings > 0
                            ? `${s.averageRating.toFixed(2)} / 5 (${
                                s.totalRatings
                              } reviews)`
                            : 'No ratings yet'}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setDetailsUser(null)}
              >
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function AddUserModal({ open, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('NORMAL_USER');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const resetAndClose = () => {
    setName('');
    setEmail('');
    setAddress('');
    setPassword('');
    setRole('NORMAL_USER');
    setError(null);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const err =
      validateName(name) ||
      validateEmail(email) ||
      validateAddress(address) ||
      validatePassword(password);
    if (err) {
      setError(err);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          address: address.trim(),
          password,
          role,
        }),
      });
      onCreated(res.user);
      resetAndClose();
    } catch (errRes) {
      setError(
        errRes instanceof ApiError ? errRes.message : 'Failed to create user'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const nameLen = name.trim().length;
  const addrLen = address.trim().length;

  return (
    <Modal open={open} title="Add New User" onClose={resetAndClose}>
      <form onSubmit={handleSubmit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="au-name">
              Full Name
            </label>
            <span
              className={`char-count ${
                nameLen >= 20 && nameLen <= 60
                  ? 'valid'
                  : nameLen > 0
                  ? 'invalid'
                  : ''
              }`}
            >
              {nameLen}/60 (min 20)
            </span>
          </div>
          <input
            id="au-name"
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="20–60 characters"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="au-email">
            Email Address
          </label>
          <input
            id="au-email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
          />
        </div>

        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="au-address">
              Address
            </label>
            <span className={`char-count ${addrLen > 400 ? 'invalid' : ''}`}>
              {addrLen}/400
            </span>
          </div>
          <textarea
            id="au-address"
            rows={2}
            className="textarea"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Full mailing address (max 400 chars)"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="au-password">
            Password
          </label>
          <input
            id="au-password"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8–16 chars, 1 uppercase, 1 special char"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="au-role">
            Role
          </label>
          <select
            id="au-role"
            className="select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="NORMAL_USER">Normal User</option>
            <option value="SYSTEM_ADMIN">System Administrator</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetAndClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Creating...' : 'Create User'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AddStoreModal({ open, storeOwners, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [ownerMode, setOwnerMode] = useState('none');
  const [ownerId, setOwnerId] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const resetAndClose = () => {
    setName('');
    setEmail('');
    setAddress('');
    setOwnerMode('none');
    setOwnerId('');
    setOwnerPassword('');
    setError(null);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const baseErr =
      validateName(name) || validateEmail(email) || validateAddress(address);
    if (baseErr) {
      setError(baseErr);
      return;
    }

    if (ownerMode === 'existing' && !ownerId) {
      setError('Please select an existing Store Owner');
      return;
    }

    if (ownerMode === 'create') {
      const passErr = validatePassword(ownerPassword);
      if (passErr) {
        setError(`Store Owner ${passErr}`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        address: address.trim(),
        ...(ownerMode === 'existing' ? { ownerId } : {}),
        ...(ownerMode === 'create'
          ? { createOwnerAccount: true, ownerPassword }
          : {}),
      };
      const res = await apiRequest('/admin/stores', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      onCreated(res.store);
      resetAndClose();
    } catch (errRes) {
      setError(
        errRes instanceof ApiError ? errRes.message : 'Failed to create store'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const nameLen = name.trim().length;
  const addrLen = address.trim().length;

  return (
    <Modal open={open} title="Add New Store" onClose={resetAndClose}>
      <form onSubmit={handleSubmit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="as-name">
              Store Name
            </label>
            <span
              className={`char-count ${
                nameLen >= 20 && nameLen <= 60
                  ? 'valid'
                  : nameLen > 0
                  ? 'invalid'
                  : ''
              }`}
            >
              {nameLen}/60 (min 20)
            </span>
          </div>
          <input
            id="as-name"
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="20–60 characters"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="as-email">
            Store Email
          </label>
          <input
            id="as-email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="store@example.com"
          />
        </div>

        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="as-address">
              Store Address
            </label>
            <span className={`char-count ${addrLen > 400 ? 'invalid' : ''}`}>
              {addrLen}/400
            </span>
          </div>
          <textarea
            id="as-address"
            rows={2}
            className="textarea"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Store physical address (max 400 chars)"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="as-owner-mode">
            Store Owner Assignment
          </label>
          <select
            id="as-owner-mode"
            className="select"
            value={ownerMode}
            onChange={(e) => setOwnerMode(e.target.value)}
          >
            <option value="none">No owner assigned yet</option>
            <option value="existing">Assign existing Store Owner</option>
            <option value="create">
              Create Store Owner login with this store&apos;s details
            </option>
          </select>
        </div>

        {ownerMode === 'existing' && (
          <div className="form-group">
            <label className="form-label" htmlFor="as-owner-id">
              Select Store Owner
            </label>
            <select
              id="as-owner-id"
              className="select"
              value={ownerId}
              onChange={(e) => setOwnerId(e.target.value)}
            >
              <option value="">-- Choose Store Owner --</option>
              {storeOwners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email})
                </option>
              ))}
            </select>
          </div>
        )}

        {ownerMode === 'create' && (
          <div className="form-group">
            <label className="form-label" htmlFor="as-owner-password">
              Store Owner Account Password
            </label>
            <input
              id="as-owner-password"
              type="password"
              className="input"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              placeholder="8–16 chars, 1 uppercase, 1 special char"
            />
            <p className="field-hint">
              Creates a Store Owner login using the store&apos;s name, email,
              and address.
            </p>
          </div>
        )}

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetAndClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Creating...' : 'Create Store'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
