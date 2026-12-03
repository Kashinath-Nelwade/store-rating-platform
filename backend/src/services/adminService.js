import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../db/index.js';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../utils/errors.js';
import { FilterBuilder, resolveSort } from '../utils/sqlQuery.js';

const SALT_ROUNDS = 10;

const USER_SORT_COLUMNS = {
  name: 'LOWER(u.name)',
  email: 'LOWER(u.email)',
  address: 'LOWER(u.address)',
  role: 'u.role::text',
  rating: 'COALESCE(AVG(r.rating), -1)',
  createdAt: 'u.created_at',
};

const STORE_SORT_COLUMNS = {
  name: 'LOWER(s.name)',
  email: 'LOWER(s.email)',
  address: 'LOWER(s.address)',
  rating: 'COALESCE(AVG(r.rating), 0)',
  totalRatings: 'COUNT(r.id)',
  createdAt: 's.created_at',
};

export async function getDashboardStats() {
  const result = await query(`
    SELECT
      (SELECT COUNT(*) FROM users) AS total_users,
      (SELECT COUNT(*) FROM stores) AS total_stores,
      (SELECT COUNT(*) FROM ratings) AS total_ratings
  `);
  const row = result.rows[0];
  return {
    totalUsers: Number(row.total_users),
    totalStores: Number(row.total_stores),
    totalRatings: Number(row.total_ratings),
  };
}

export async function listUsers(filters) {
  const fb = new FilterBuilder()
    .addILike('u.name', filters.name)
    .addILike('u.email', filters.email)
    .addILike('u.address', filters.address);

  if (
    filters.role &&
    ['SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER'].includes(filters.role)
  ) {
    fb.addEquals('u.role::text', filters.role);
  }

  const { whereSql, params } = fb.buildWhereClause();
  const { column, direction } = resolveSort(
    filters.sortBy,
    filters.sortOrder,
    USER_SORT_COLUMNS,
    'LOWER(u.name)'
  );

  const sql = `
    SELECT
      u.id,
      u.name,
      u.email,
      u.address,
      u.role,
      u.created_at AS "createdAt",
      CASE
        WHEN u.role = 'STORE_OWNER' THEN ROUND(COALESCE(AVG(r.rating), 0), 2)::float
        ELSE NULL
      END AS rating
    FROM users u
    LEFT JOIN stores s ON s.owner_id = u.id
    LEFT JOIN ratings r ON r.store_id = s.id
    ${whereSql}
    GROUP BY u.id
    ORDER BY ${column} ${direction}, LOWER(u.name) ASC
  `;

  const result = await query(sql, params);
  return result.rows;
}

export async function getUserDetails(userId) {
  const userResult = await query(
    `SELECT id, name, email, address, role, created_at AS "createdAt"
     FROM users
     WHERE id = $1`,
    [userId]
  );

  const user = userResult.rows[0];
  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (user.role !== 'STORE_OWNER') {
    return {
      ...user,
      rating: null,
      totalRatings: null,
      stores: [],
    };
  }

  const storesResult = await query(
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
    [userId]
  );

  const aggregateResult = await query(
    `SELECT
       ROUND(COALESCE(AVG(r.rating), 0), 2)::float AS "averageRating",
       COUNT(r.id)::int AS "totalRatings"
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.owner_id = $1`,
    [userId]
  );

  const agg = aggregateResult.rows[0];

  return {
    ...user,
    rating: agg ? agg.averageRating : 0,
    totalRatings: agg ? agg.totalRatings : 0,
    stores: storesResult.rows,
  };
}

export async function createUserByAdmin(input) {
  const existing = await query(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
    [input.email]
  );
  if (existing.rows.length > 0) {
    throw new ConflictError('A user with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const result = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, address, role, created_at AS "createdAt"`,
    [input.name, input.email, passwordHash, input.address, input.role]
  );

  const created = result.rows[0];
  return {
    ...created,
    rating: created.role === 'STORE_OWNER' ? 0 : null,
  };
}

export async function listStores(filters) {
  const fb = new FilterBuilder()
    .addILike('s.name', filters.name)
    .addILike('s.email', filters.email)
    .addILike('s.address', filters.address);

  const { whereSql, params } = fb.buildWhereClause();
  const { column, direction } = resolveSort(
    filters.sortBy,
    filters.sortOrder,
    STORE_SORT_COLUMNS,
    'LOWER(s.name)'
  );

  const sql = `
    SELECT
      s.id,
      s.name,
      s.email,
      s.address,
      s.owner_id AS "ownerId",
      owner.name AS "ownerName",
      ROUND(COALESCE(AVG(r.rating), 0), 2)::float AS rating,
      COUNT(r.id)::int AS "totalRatings",
      s.created_at AS "createdAt"
    FROM stores s
    LEFT JOIN users owner ON owner.id = s.owner_id
    LEFT JOIN ratings r ON r.store_id = s.id
    ${whereSql}
    GROUP BY s.id, owner.name
    ORDER BY ${column} ${direction}, LOWER(s.name) ASC
  `;

  const result = await query(sql, params);
  return result.rows;
}

export async function createStoreByAdmin(input) {
  return withTransaction(async (tx) => {
    const existingStore = await tx.query(
      'SELECT id FROM stores WHERE LOWER(email) = LOWER($1)',
      [input.email]
    );
    if (existingStore.rows.length > 0) {
      throw new ConflictError('A store with this email already exists');
    }

    let resolvedOwnerId = input.ownerId || null;
    let resolvedOwnerName = null;

    if (input.createOwnerAccount && input.ownerPassword) {
      const ownerName = input.ownerName || input.name;
      const ownerEmail = input.ownerEmail || input.email;
      const ownerAddress = input.ownerAddress || input.address;

      const existingOwner = await tx.query(
        'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
        [ownerEmail]
      );
      if (existingOwner.rows.length > 0) {
        throw new ConflictError(
          'A user account with the owner email already exists'
        );
      }

      const passwordHash = await bcrypt.hash(input.ownerPassword, SALT_ROUNDS);
      const ownerRes = await tx.query(
        `INSERT INTO users (name, email, password_hash, address, role)
         VALUES ($1, $2, $3, $4, 'STORE_OWNER')
         RETURNING id, name`,
        [ownerName, ownerEmail, passwordHash, ownerAddress]
      );
      resolvedOwnerId = ownerRes.rows[0].id;
      resolvedOwnerName = ownerRes.rows[0].name;
    } else if (resolvedOwnerId) {
      const ownerRes = await tx.query(
        'SELECT id, name, role FROM users WHERE id = $1',
        [resolvedOwnerId]
      );
      const owner = ownerRes.rows[0];
      if (!owner) {
        throw new BadRequestError('Selected store owner does not exist');
      }
      if (owner.role !== 'STORE_OWNER') {
        throw new BadRequestError(
          'Assigned store owner must have the STORE_OWNER role'
        );
      }
      resolvedOwnerName = owner.name;
    }

    const storeRes = await tx.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id AS "ownerId", created_at AS "createdAt"`,
      [input.name, input.email, input.address, resolvedOwnerId]
    );

    const store = storeRes.rows[0];
    return {
      ...store,
      ownerName: resolvedOwnerName,
      rating: 0,
      totalRatings: 0,
    };
  });
}
