const userService = require('../services/userService');

async function getAll(req, res, next) {
  try {
    const result = await userService.getAll(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const user = await userService.getOne(Number(req.params.id));
    res.json({ success: true, data: { user } });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const user = await userService.create(req.body);
    res.status(201).json({ success: true, data: { user } });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const user = await userService.update(
      Number(req.params.id),
      req.body,
      req.user
    );
    res.json({ success: true, data: { user } });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await userService.remove(Number(req.params.id), req.user);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) { next(err); }
}

module.exports = { getAll, getOne, create, update, remove };