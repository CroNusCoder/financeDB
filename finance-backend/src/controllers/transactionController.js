const txService = require('../services/transactionService');

async function getAll(req, res, next) {
  try {
    const result = await txService.getAll(req.query, req.user);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const tx = await txService.getOne(Number(req.params.id), req.user);
    res.json({ success: true, data: { transaction: tx } });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const tx = await txService.create(req.body, req.user);
    res.status(201).json({ success: true, data: { transaction: tx } });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const tx = await txService.update(
      Number(req.params.id), req.body, req.user
    );
    res.json({ success: true, data: { transaction: tx } });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await txService.remove(Number(req.params.id), req.user);
    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (err) { next(err); }
}

module.exports = { getAll, getOne, create, update, remove };