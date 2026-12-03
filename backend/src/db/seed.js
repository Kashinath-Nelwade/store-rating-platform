import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { closeDb, initSchema, query } from './index.js';

export async function seedDatabase() {
  const existing = await query('SELECT COUNT(*) AS count FROM users');
  if (Number(existing.rows[0].count) > 0) {
    return;
  }

  const adminPass = await bcrypt.hash('Admin@1234', 10);
  const ownerPass = await bcrypt.hash('Owner@1234', 10);
  const userPass = await bcrypt.hash('User@12345', 10);

  // Insert users (all names strictly 20-60 chars)
  await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'SYSTEM_ADMIN')
     RETURNING id`,
    [
      'Alexander Vance Administrator',
      'admin@storepulse.com',
      adminPass,
      '100 Enterprise Plaza, Suite 500, San Francisco, CA 94105',
    ]
  );

  const owner1 = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'STORE_OWNER')
     RETURNING id`,
    [
      'Eleanor Rigby Coffee Roasters',
      'eleanor@roastcraft.com',
      ownerPass,
      '214 Market Street, Downtown District, Seattle, WA 98101',
    ]
  );

  const owner2 = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'STORE_OWNER')
     RETURNING id`,
    [
      'Marcus Sterling Bookshop Owner',
      'marcus@sterlingbooks.com',
      ownerPass,
      '842 Hawthorne Boulevard, Arts Quarter, Portland, OR 97214',
    ]
  );

  const owner3 = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'STORE_OWNER')
     RETURNING id`,
    [
      'Sophia Chen Artisan Bakery Lead',
      'sophia@artisanhearth.com',
      ownerPass,
      '455 Valencia Street, Mission District, San Francisco, CA 94103',
    ]
  );

  const user1 = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'NORMAL_USER')
     RETURNING id`,
    [
      'Jonathan Miller Verified Buyer',
      'jonathan@example.com',
      userPass,
      '712 Oakwood Avenue, Apt 4B, Austin, TX 78704',
    ]
  );

  const user2 = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'NORMAL_USER')
     RETURNING id`,
    [
      'Priya Sharma Local Food Critic',
      'priya@example.com',
      userPass,
      '309 Pinecrest Drive, Capitol Hill, Seattle, WA 98102',
    ]
  );

  const user3 = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'NORMAL_USER')
     RETURNING id`,
    [
      'Daniel Brooks Community Member',
      'daniel@example.com',
      userPass,
      '128 Maple Lane, Pearl District, Portland, OR 97209',
    ]
  );

  const user4 = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'NORMAL_USER')
     RETURNING id`,
    [
      'Clara Oswald Weekend Shopper',
      'clara@example.com',
      userPass,
      '950 Divisadero Street, San Francisco, CA 94115',
    ]
  );

  // Insert stores (all names strictly 20-60 chars)
  const store1 = await query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [
      'RoastCraft Specialty Coffee Hub',
      'contact@roastcraft.com',
      '214 Market Street, Downtown District, Seattle, WA 98101',
      owner1.rows[0].id,
    ]
  );

  const store2 = await query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [
      'Sterling Independent Bookhouse',
      'hello@sterlingbooks.com',
      '842 Hawthorne Boulevard, Arts Quarter, Portland, OR 97214',
      owner2.rows[0].id,
    ]
  );

  const store3 = await query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [
      'Artisan Hearth Sourdough Bakery',
      'orders@artisanhearth.com',
      '455 Valencia Street, Mission District, San Francisco, CA 94103',
      owner3.rows[0].id,
    ]
  );

  const store4 = await query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [
      'GreenLeaf Organic Market Place',
      'support@greenleafmarket.com',
      '620 Congress Avenue, Central Austin, TX 78701',
      null,
    ]
  );

  const ratingsData = [
    [user1.rows[0].id, store1.rows[0].id, 5],
    [user2.rows[0].id, store1.rows[0].id, 4],
    [user3.rows[0].id, store1.rows[0].id, 5],
    [user4.rows[0].id, store1.rows[0].id, 4],
    [user1.rows[0].id, store2.rows[0].id, 4],
    [user2.rows[0].id, store2.rows[0].id, 5],
    [user3.rows[0].id, store3.rows[0].id, 5],
    [user4.rows[0].id, store3.rows[0].id, 3],
    [user2.rows[0].id, store4.rows[0].id, 4],
  ];

  for (const [uId, sId, rating] of ratingsData) {
    await query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)`,
      [uId, sId, rating]
    );
  }
}

const isDirectRun =
  process.argv[1] &&
  pathMatches(fileURLToPath(import.meta.url), process.argv[1]);

function pathMatches(fileUrlPath, argPath) {
  return path.resolve(fileUrlPath).toLowerCase() === path.resolve(argPath).toLowerCase();
}

if (isDirectRun) {
  initSchema()
    .then(() => seedDatabase())
    .then(() => {
      console.log('Seed data inserted successfully.');
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(() => closeDb());
}
