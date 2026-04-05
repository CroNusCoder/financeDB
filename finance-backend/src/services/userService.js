const User = require('../models/user');
const bcrypt = require('bcryptjs');
const { NotFoundError, ConflictError, ForbiddenError } = require('../utils/errors');

function getAll(query) {
  const page  = parseInt(query.page)  || 1;
  const limit = parseInt(query.limit) || 20;
  return User.findAll({ page, limit });
}

function getOne(id) {
  const user = User.findById(id);
  if (!user) throw new NotFoundError('User');
  return user;
}

async function create(data) {
  if (User.emailExists(data.email)) {
    throw new ConflictError('Email already registered');
  }
  const hashed = await bcrypt.hash(data.password, 10);
  return User.create({ ...data, password: hashed });
}

function update(id, fields, requestingUser) {
  const target = User.findById(id);
  if (!target) throw new NotFoundError('User');

  // Non-admins can only update themselves
  if (requestingUser.role !== 'admin' && requestingUser.id !== id) {
    throw new ForbiddenError();
  }

  // Only admins can change roles or status
  if (requestingUser.role !== 'admin') {
    delete fields.role;
    delete fields.status;
  }

  if (fields.email && User.emailExists(fields.email, id)) {
    throw new ConflictError('Email already in use');
  }

  return User.update(id, fields);
}

function remove(id, requestingUser) {
  // Admin cannot delete themselves
  if (requestingUser.id === id) {
    throw new ForbiddenError('You cannot delete your own account');
  }

  const existed = User.delete(id);
  if (!existed) throw new NotFoundError('User');
}

module.exports = { getAll, getOne, create, update, remove };