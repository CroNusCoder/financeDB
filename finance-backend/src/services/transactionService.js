const Transaction = require('../models/transaction');
const { NotFoundError, ForbiddenError } = require('../utils/errors');

function getAll(query, requestingUser) {
  const filters = {
    type:      query.type,
    category:  query.category,
    date_from: query.date_from,
    date_to:   query.date_to,
    page:      parseInt(query.page)  || 1,
    limit:     parseInt(query.limit) || 20,
  };

  // Viewers and analysts only see their own transactions
  if (requestingUser.role !== 'admin') {
    filters.user_id = requestingUser.id;
  }

  return Transaction.findAll(filters);
}

function getOne(id, requestingUser) {
  const tx = Transaction.findById(id);
  if (!tx) throw new NotFoundError('Transaction');

  // Non-admins cannot view other users transactions
  if (requestingUser.role !== 'admin' && tx.user_id !== requestingUser.id) {
    throw new ForbiddenError();
  }

  return tx;
}

function create(data, requestingUser) {
  // Always assign to the requesting user unless admin specifies otherwise
  const user_id = data.user_id && requestingUser.role === 'admin'
    ? data.user_id
    : requestingUser.id;

  return Transaction.create({ ...data, user_id });
}

function update(id, fields, requestingUser) {
  const tx = Transaction.findById(id);
  if (!tx) throw new NotFoundError('Transaction');

  if (requestingUser.role !== 'admin' && tx.user_id !== requestingUser.id) {
    throw new ForbiddenError();
  }

  return Transaction.update(id, fields);
}

function remove(id, requestingUser) {
  const tx = Transaction.findById(id);
  if (!tx) throw new NotFoundError('Transaction');

  if (requestingUser.role !== 'admin' && tx.user_id !== requestingUser.id) {
    throw new ForbiddenError();
  }

  Transaction.softDelete(id);
}

module.exports = { getAll, getOne, create, update, remove };