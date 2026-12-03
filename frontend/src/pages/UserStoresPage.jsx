import { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Search, Star } from 'lucide-react';
import { ApiError, apiRequest, buildQueryString } from '../api/client';
import { SortableTable } from '../components/SortableTable';
import { StarRating } from '../components/StarRating';

export function UserStoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [nameFilter, setNameFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [draftRatings, setDraftRatings] = useState({});
  const [savingStoreId, setSavingStoreId] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQueryString({
        name: nameFilter,
        address: addressFilter,
        sortBy,
        sortOrder,
      });
      const res = await apiRequest(`/stores${qs}`);
      setStores(res.stores);
      setDraftRatings((prev) => {
        const next = { ...prev };
        for (const s of res.stores) {
          if (next[s.id] === undefined && s.userRating !== null) {
            next[s.id] = s.userRating;
          }
        }
        return next;
      });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load stores'
      );
    } finally {
      setLoading(false);
    }
  }, [nameFilter, addressFilter, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(fetchStores, 200);
    return () => clearTimeout(timer);
  }, [fetchStores]);

  const handleSortChange = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const handleSubmitRating = async (store) => {
    const selected = draftRatings[store.id] ?? store.userRating ?? 0;
    if (selected < 1 || selected > 5) {
      setError('Please select a rating from 1 to 5 stars before submitting.');
      return;
    }

    setSavingStoreId(store.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest(`/stores/${store.id}/rating`, {
        method: 'PUT',
        body: JSON.stringify({ rating: selected }),
      });

      setStores((prev) =>
        prev.map((item) =>
          item.id === store.id
            ? {
                ...item,
                userRating: res.userRating,
                overallRating: res.overallRating,
                totalRatings: res.totalRatings,
              }
            : item
        )
      );
      setFeedback(
        store.userRating === null
          ? `Submitted ${res.userRating}-star rating for ${store.name}.`
          : `Updated your rating for ${store.name} to ${res.userRating} stars.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to submit rating'
      );
    } finally {
      setSavingStoreId(null);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Store Name',
      sortKey: 'name',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.name}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
            {row.email}
          </div>
        </div>
      ),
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
      key: 'overallRating',
      label: 'Overall Rating',
      sortKey: 'overallRating',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="rating-pill">
            <Star size={16} fill="#f59e0b" stroke="#f59e0b" />
            <span>
              {row.totalRatings > 0 ? row.overallRating.toFixed(2) : 'N/A'}
            </span>
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
            ({row.totalRatings} {row.totalRatings === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      ),
    },
    {
      key: 'userRating',
      label: 'Your Submitted Rating',
      sortKey: 'userRating',
      render: (row) =>
        row.userRating !== null ? (
          <span className="badge badge-user">
            {row.userRating} / 5 Stars
          </span>
        ) : (
          <span style={{ color: 'var(--text-light)', fontSize: '0.84rem' }}>
            Not rated yet
          </span>
        ),
    },
    {
      key: 'action',
      label: 'Submit / Modify Rating',
      render: (row) => {
        const selected = draftRatings[row.id] ?? row.userRating ?? 0;
        const isSaving = savingStoreId === row.id;
        const isModified = row.userRating !== null;

        return (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              flexWrap: 'wrap',
            }}
          >
            <StarRating
              interactive
              value={selected}
              disabled={isSaving}
              onChange={(val) =>
                setDraftRatings((prev) => ({ ...prev, [row.id]: val }))
              }
            />
            <button
              type="button"
              className={`btn btn-sm ${
                isModified ? 'btn-secondary' : 'btn-primary'
              }`}
              disabled={isSaving || selected === 0}
              onClick={() => handleSubmitRating(row)}
            >
              {isSaving
                ? 'Saving...'
                : isModified
                ? 'Modify Rating'
                : 'Submit Rating'}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Registered Stores</h1>
          <p className="page-description">
            Search stores by name or address, view community ratings, and submit
            or update your 1–5 star rating.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">All Stores ({stores.length})</h2>
          {(nameFilter || addressFilter) && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setNameFilter('');
                setAddressFilter('');
              }}
            >
              <RotateCcw size={14} />
              <span>Clear Search</span>
            </button>
          )}
        </div>

        <div className="filters-bar">
          <div>
            <label className="form-label" htmlFor="search-store-name">
              Search by Store Name
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="search-store-name"
                type="text"
                className="input"
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
                placeholder="e.g., RoastCraft, Bookhouse..."
                style={{ paddingLeft: '2.1rem' }}
              />
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: '0.7rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-light)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="search-store-address">
              Search by Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="search-store-address"
                type="text"
                className="input"
                value={addressFilter}
                onChange={(e) => setAddressFilter(e.target.value)}
                placeholder="e.g., Seattle, Austin, Market Street..."
                style={{ paddingLeft: '2.1rem' }}
              />
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: '0.7rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-light)',
                }}
              />
            </div>
          </div>
        </div>

        <SortableTable
          columns={columns}
          rows={stores}
          rowKey={(row) => row.id}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          loading={loading}
          emptyMessage="No stores match your search criteria."
        />
      </div>
    </div>
  );
}
