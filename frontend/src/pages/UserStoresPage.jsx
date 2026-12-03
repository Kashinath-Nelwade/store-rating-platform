import { useCallback, useEffect, useState } from 'react';
import { MapPin, RotateCcw, Search, Star, Store } from 'lucide-react';
import { ApiError, apiRequest, buildQueryString } from '../api/client';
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
      const qs = buildQueryString({ name: nameFilter, address: addressFilter, sortBy, sortOrder });
      const res = await apiRequest(`/stores${qs}`);
      setStores(res.stores);
      setDraftRatings((prev) => {
        const next = { ...prev };
        for (const s of res.stores) {
          if (next[s.id] === undefined && s.userRating !== null) next[s.id] = s.userRating;
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load stores');
    } finally {
      setLoading(false);
    }
  }, [nameFilter, addressFilter, sortBy, sortOrder]);

  useEffect(() => {
    const t = setTimeout(fetchStores, 200);
    return () => clearTimeout(t);
  }, [fetchStores]);

  const handleSubmitRating = async (store) => {
    const selected = draftRatings[store.id] ?? store.userRating ?? 0;
    if (selected < 1 || selected > 5) { setError('Select a rating from 1 to 5 stars.'); return; }
    setSavingStoreId(store.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest(`/stores/${store.id}/rating`, {
        method: 'PUT',
        body: JSON.stringify({ rating: selected }),
      });
      setStores((prev) => prev.map((item) =>
        item.id === store.id
          ? { ...item, userRating: res.userRating, overallRating: res.overallRating, totalRatings: res.totalRatings }
          : item
      ));
      setFeedback(
        store.userRating === null
          ? `Submitted ${res.userRating}-star rating for ${store.name}.`
          : `Updated your rating for ${store.name} to ${res.userRating} stars.`
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to submit rating');
    } finally {
      setSavingStoreId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stores</h1>
          <p className="page-description">Browse stores and share your rating.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <select className="select" style={{ width: 'auto' }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Sort: Name</option>
            <option value="overallRating">Sort: Rating</option>
          </select>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSortOrder(o => o === 'asc' ? 'desc' : 'asc')}>
            {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="panel">
        <div className="filters-bar" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
          <div>
            <label className="form-label" htmlFor="s-name">Store name</label>
            <div style={{ position: 'relative' }}>
              <input id="s-name" type="text" className="input" value={nameFilter} onChange={(e) => setNameFilter(e.target.value)} placeholder="Search by name..." style={{ paddingLeft: '2.1rem' }} />
              <Search size={14} style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
            </div>
          </div>
          <div>
            <label className="form-label" htmlFor="s-addr">Address</label>
            <div style={{ position: 'relative' }}>
              <input id="s-addr" type="text" className="input" value={addressFilter} onChange={(e) => setAddressFilter(e.target.value)} placeholder="Search by address..." style={{ paddingLeft: '2.1rem' }} />
              <Search size={14} style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            {(nameFilter || addressFilter) && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setNameFilter(''); setAddressFilter(''); }}>
                <RotateCcw size={14} /> Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading stores...</div>
        ) : stores.length === 0 ? (
          <div className="empty-state">No stores match your search.</div>
        ) : (
          <div className="store-grid">
            {stores.map((store) => {
              const selected = draftRatings[store.id] ?? store.userRating ?? 0;
              const isSaving = savingStoreId === store.id;
              return (
                <div key={store.id} className="store-card">
                  <div className="store-card-header">
                    <div className="store-card-icon"><Store size={20} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="store-card-name">{store.name}</div>
                      <div className="store-card-email">{store.email}</div>
                    </div>
                    {store.userRating !== null && (
                      <span className="badge badge-user">{store.userRating}★</span>
                    )}
                  </div>

                  <div className="store-card-address">
                    <MapPin size={13} style={{ color: 'var(--text-3)', flexShrink: 0, marginTop: '2px' }} />
                    <span>{store.address}</span>
                  </div>

                  <div className="store-card-rating">
                    <div>
                      <div className="store-card-rating-label">Community rating</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <StarRating value={store.overallRating ?? 0} size={14} />
                        <span className="store-card-rating-val">
                          {store.totalRatings > 0 ? store.overallRating.toFixed(1) : '—'}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                          ({store.totalRatings})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="store-card-actions">
                    <StarRating interactive value={selected} disabled={isSaving} size={22}
                      onChange={(val) => setDraftRatings((prev) => ({ ...prev, [store.id]: val }))} />
                    <button
                      type="button"
                      className={`btn btn-sm ${store.userRating !== null ? 'btn-secondary' : 'btn-primary'}`}
                      style={{ marginLeft: 'auto' }}
                      disabled={isSaving || selected === 0}
                      onClick={() => handleSubmitRating(store)}
                    >
                      {isSaving ? 'Saving...' : store.userRating !== null ? 'Update' : 'Rate'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
