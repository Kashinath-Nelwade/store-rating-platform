import { useCallback, useEffect, useState } from 'react';
import { MessageSquareQuote, RotateCcw, Star, Store } from 'lucide-react';
import { ApiError, apiRequest, buildQueryString } from '../api/client';
import { SortableTable } from '../components/SortableTable';
import { StarRating } from '../components/StarRating';

export function OwnerDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [nameFilter, setNameFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQueryString({
        name: nameFilter,
        email: emailFilter,
        address: addressFilter,
        sortBy,
        sortOrder,
      });
      const res = await apiRequest(`/owner/dashboard${qs}`);
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load store owner dashboard'
      );
    } finally {
      setLoading(false);
    }
  }, [nameFilter, emailFilter, addressFilter, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(fetchDashboard, 200);
    return () => clearTimeout(timer);
  }, [fetchDashboard]);

  const handleSortChange = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer Name',
      sortKey: 'name',
      render: (row) => <span style={{ fontWeight: 600 }}>{row.userName}</span>,
    },
    {
      key: 'email',
      label: 'Email',
      sortKey: 'email',
      render: (row) => row.userEmail,
    },
    {
      key: 'address',
      label: 'Address',
      sortKey: 'address',
      render: (row) => (
        <span style={{ color: 'var(--text-muted)' }}>{row.userAddress}</span>
      ),
    },
    ...(data && data.stores.length > 1
      ? [
          {
            key: 'storeName',
            label: 'Store',
            sortKey: 'storeName',
            render: (row) => row.storeName,
          },
        ]
      : []),
    {
      key: 'rating',
      label: 'Submitted Rating',
      sortKey: 'rating',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <StarRating value={row.rating} size={16} />
          <span className="rating-pill">{row.rating}/5</span>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Last Updated',
      sortKey: 'updatedAt',
      render: (row) => new Date(row.updatedAt).toLocaleDateString(),
    },
  ];

  const hasFilters = Boolean(nameFilter || emailFilter || addressFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Store Owner Dashboard</h1>
          <p className="page-description">
            Track your store&apos;s average rating and review feedback from
            customers who rated your store.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon amber">
            <Star size={22} />
          </div>
          <div>
            <div className="stat-label">Average Store Rating</div>
            <div className="stat-value">
              {data && data.totalRatings > 0
                ? `${data.averageRating.toFixed(2)} / 5`
                : 'No ratings yet'}
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon indigo">
            <MessageSquareQuote size={22} />
          </div>
          <div>
            <div className="stat-label">Total Submitted Ratings</div>
            <div className="stat-value">{data?.totalRatings ?? 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <Store size={22} />
          </div>
          <div>
            <div className="stat-label">Managed Stores</div>
            <div className="stat-value">{data?.stores.length ?? 0}</div>
          </div>
        </div>
      </div>

      {data && data.stores.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="panel-header">
              <h2 className="panel-title">Your Store Details</h2>
            </div>
            <div className="panel-body">
              {data.stores.map((store) => (
                <div
                  key={store.id}
                  style={{
                    paddingBottom: data.stores.length > 1 ? '0.85rem' : 0,
                    marginBottom: data.stores.length > 1 ? '0.85rem' : 0,
                    borderBottom:
                      data.stores.length > 1
                        ? '1px solid var(--border)'
                        : 'none',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                    {store.name}
                  </div>
                  <div
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-muted)',
                      marginTop: '0.2rem',
                    }}
                  >
                    {store.email} &bull; {store.address}
                  </div>
                  <div
                    style={{
                      marginTop: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <StarRating value={store.averageRating} size={16} />
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                      {store.totalRatings > 0
                        ? `${store.averageRating.toFixed(2)} (${
                            store.totalRatings
                          } ratings)`
                        : 'No ratings yet'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 0 }}>
            <div className="panel-header">
              <h2 className="panel-title">Rating Distribution</h2>
            </div>
            <div className="panel-body">
              {data.ratingBreakdown.map((item) => {
                const pct =
                  data.totalRatings > 0
                    ? Math.round((item.count / data.totalRatings) * 100)
                    : 0;
                return (
                  <div className="breakdown-row" key={item.stars}>
                    <span style={{ width: '48px', fontWeight: 600 }}>
                      {item.stars} Star{item.stars > 1 ? 's' : ''}
                    </span>
                    <div className="breakdown-track">
                      <div
                        className="breakdown-fill"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span
                      style={{
                        width: '36px',
                        textAlign: 'right',
                        color: 'var(--text-muted)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">
            Users Who Rated Your Store ({data?.raters.length ?? 0})
          </h2>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setNameFilter('');
                setEmailFilter('');
                setAddressFilter('');
              }}
            >
              <RotateCcw size={14} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        <div className="filters-bar">
          <div>
            <label className="form-label" htmlFor="owner-filter-name">
              Filter by User Name
            </label>
            <input
              id="owner-filter-name"
              type="text"
              className="input"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              placeholder="Search customer name..."
            />
          </div>
          <div>
            <label className="form-label" htmlFor="owner-filter-email">
              Filter by Email
            </label>
            <input
              id="owner-filter-email"
              type="text"
              className="input"
              value={emailFilter}
              onChange={(e) => setEmailFilter(e.target.value)}
              placeholder="Search customer email..."
            />
          </div>
          <div>
            <label className="form-label" htmlFor="owner-filter-address">
              Filter by Address
            </label>
            <input
              id="owner-filter-address"
              type="text"
              className="input"
              value={addressFilter}
              onChange={(e) => setAddressFilter(e.target.value)}
              placeholder="Search customer address..."
            />
          </div>
        </div>

        <SortableTable
          columns={columns}
          rows={data?.raters ?? []}
          rowKey={(row) => row.ratingId}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          loading={loading}
          emptyMessage="No ratings have been submitted for your store yet."
        />
      </div>
    </div>
  );
}
