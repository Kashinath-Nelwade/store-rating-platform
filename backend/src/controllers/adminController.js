import * as adminService from '../services/adminService.js';

export async function getDashboard(_req, res, next) {
  try {
    const stats = await adminService.getDashboardStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

export async function getUsers(req, res, next) {
  try {
    const users = await adminService.listUsers({
      name: req.query.name,
      email: req.query.email,
      address: req.query.address,
      role: req.query.role,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(req, res, next) {
  try {
    const user = await adminService.getUserDetails(String(req.params.id));
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const user = await adminService.createUserByAdmin(req.body);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function getStores(req, res, next) {
  try {
    const stores = await adminService.listStores({
      name: req.query.name,
      email: req.query.email,
      address: req.query.address,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
    });
    res.json({ stores });
  } catch (err) {
    next(err);
  }
}

export async function createStore(req, res, next) {
  try {
    const store = await adminService.createStoreByAdmin(req.body);
    res.status(201).json({ store });
  } catch (err) {
    next(err);
  }
}
