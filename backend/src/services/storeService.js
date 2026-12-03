import { query } from '../db/index.js';
import { NotFoundError } from '../utils/errors.js';
import { FilterBuilder, resolveSort } from '../utils/sqlQuery.js';

const USER_STORE_SORT_COLUMNS = {
  name: 'LOWER(s.name)',
  address: 'LOWER(s.address)',
  overallRating: 'COALESCE(AVG(all_r.rating), 0)',
  userRating: 'COALESCE(MAX(my_r.rating), 0)',
  totalRatings: 'COUNT(DISTINCT all_r.id)',
  createdAt: 's.created_at',
};

export async function listStoresForUser(userId, filters) {
  const filterBuilder = new FilterBuilder()
    .addILike('s.name', filters.name)
    .addILike('s.address', filters.address);

  const search = filters.search?.trim();
  if (search) {
    filterBuilder.addCustom(
      (idx) => `(s.name ILIKE $${idx} OR s.address ILIKE $${idx})`,
      `%${search}%`
    );
  }

  const { whereSql, params } = filterBuilder.buildWhereClause();
  const userIdParamIdx = params.length + 1;
  const allParams = [...params, userId];

  const { column, direction } = resolveSort(
    filters.sortBy,
    filters.sortOrder,
    USER_STORE_SORT_COLUMNS,
    'LOWER(s.name)'
  );

  const sql = `
    SELECT
      s.id,
      s.name,
      s.email,
      s.address,
      ROUND(COALESCE(AVG(all_r.rating), 0), 2)::float AS "overallRating",
      COUNT(DISTINCT all_r.id)::int AS "totalRatings",
      MAX(my_r.rating)::int AS "userRating",
      MAX(my_r.updated_at) AS "userRatingUpdatedAt"
    FROM stores s
    LEFT JOIN ratings all_r ON all_r.store_id = s.id
    LEFT JOIN ratings my_r ON my_r.store_id = s.id AND my_r.user_id = $${userIdParamIdx}
    ${whereSql}
    GROUP BY s.id
    ORDER BY ${column} ${direction}, LOWER(s.name) ASC
  `;

  const result = await query(sql, allParams);
  return result.rows;
}

export async function submitOrUpdateRating(userId, storeId, ratingValue) {
  const storeExists = await query('SELECT id FROM stores WHERE id = $1', [
    storeId,
  ]);
  if (storeExists.rows.length === 0) {
    throw new NotFoundError('Store not found');
  }

  const upsertRes = await query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, store_id)
     DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()
     RETURNING rating::int, updated_at AS "updatedAt"`,
    [userId, storeId, ratingValue]
  );

  const statsRes = await query(
    `SELECT
       ROUND(COALESCE(AVG(rating), 0), 2)::float AS "overallRating",
       COUNT(id)::int AS "totalRatings"
     FROM ratings
     WHERE store_id = $1`,
    [storeId]
  );

  return {
    storeId,
    userRating: upsertRes.rows[0].rating,
    overallRating: statsRes.rows[0].overallRating,
    totalRatings: statsRes.rows[0].totalRatings,
    updatedAt: upsertRes.rows[0].updatedAt,
  };
}
