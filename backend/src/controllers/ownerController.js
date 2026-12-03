import * as ownerService from '../services/ownerService.js';

export async function getDashboard(req, res, next) {
  try {
    const data = await ownerService.getOwnerDashboard(req.user.id, {
      name: req.query.name,
      email: req.query.email,
      address: req.query.address,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
}
