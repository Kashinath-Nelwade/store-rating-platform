import * as storeService from '../services/storeService.js';

export async function listStores(req, res, next) {
  try {
    const stores = await storeService.listStoresForUser(req.user.id, {
      name: req.query.name,
      address: req.query.address,
      search: req.query.search,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
    });
    res.json({ stores });
  } catch (err) {
    next(err);
  }
}

export async function rateStore(req, res, next) {
  try {
    const result = await storeService.submitOrUpdateRating(
      req.user.id,
      String(req.params.id),
      req.body.rating
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}
