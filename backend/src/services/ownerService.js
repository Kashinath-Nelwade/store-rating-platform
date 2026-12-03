import { query } from '../db/index.js';
import { FilterBuilder, resolveSort } from '../utils/sqlQuery.js';

const OWNER_RATER_SORT_COLUMNS = {
  name: 'LOWER(u.name)',
  email: 'LOWER(u.email)',
  address: 'LOWER(u.address)',
  rating: 'r.rating',
  storeName: 'LOWER(s.name)',
  updatedAt: 'r.updated_at',
};

export async function getOwnerDashboard(ownerId, filters) {
  const storesRes = await query(
    `SELECT
       s.id,
       s.name,
       s.email,
       s.address,
       ROUND(COALESCE(AVG(r.rating), 0), 2)::float AS "averageRating",
       COUNT(r.id)::int AS "totalRatings"
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.owner_id = $1
     GROUP BY s.id
     ORDER BY LOWER(s.name) ASC`,
    [ownerId]
  );

  const aggRes = await query(
    `SELECT
       ROUND(COALESCE(AVG(r.rating), 0), 2)::float AS "averageRating",
       COUNT(r.id)::int AS "totalRatings"
     FROM stores s
     JOIN ratings r ON r.store_id = s.id
     WHERE s.owner_id = $1`,
    [ownerId]
  );

  const breakdownRes = await query(
    `SELECT r.rating::int AS stars, COUNT(*)::int AS count
     FROM ratings r
     JOIN stores s ON s.id = r.store_id
     WHERE s.owner_id = $1
     GROUP BY r.rating`,
    [ownerId]
  );

  const breakdownMap = new Map();
  for (const row of breakdownRes.rows) {
    breakdownMap.set(row.stars, row.count);
  }
  const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: breakdownMap.get(stars) || 0,
  }));

  const fb = new FilterBuilder()
    .addEquals('s.owner_id', ownerId)
    .addILike('u.name', filters.name)
    .addILike('u.email', filters.email)
    .addILike('u.address', filters.address);

  const { whereSql, params } = fb.buildWhereClause();
  const { column, direction } = resolveSort(
    filters.sortBy,
    filters.sortOrder,
    OWNER_RATER_SORT_COLUMNS,
    'r.updated_at'
  );

  const ratersRes = await query(
    `SELECT
       r.id AS "ratingId",
       r.rating::int AS rating,
       r.created_at AS "createdAt",
       r.updated_at AS "updatedAt",
       s.id AS "storeId",
       s.name AS "storeName",
       u.id AS "userId",
       u.name AS "userName",
       u.email AS "userEmail",
       u.address AS "userAddress"
     FROM ratings r
     JOIN stores s ON s.id = r.store_id
     JOIN users u ON u.id = r.user_id
     ${whereSql}
     ORDER BY ${column} ${direction}, LOWER(u.name) ASC`,
    params
  );

  return {
    stores: storesRes.rows,
    averageRating: aggRes.rows[0]?.averageRating ?? 0,
    totalRatings: aggRes.rows[0]?.totalRatings ?? 0,
    ratingBreakdown,
    raters: ratersRes.rows,
  };
}
