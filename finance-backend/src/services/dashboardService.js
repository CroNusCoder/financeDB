const Transaction = require('../models/transaction');

function getSummary(requestingUser) {
  const user_id = requestingUser.role !== 'admin'
    ? requestingUser.id
    : undefined;

  return Transaction.getSummary({ user_id });
}

function getCategoryTotals(requestingUser) {
  const user_id = requestingUser.role !== 'admin'
    ? requestingUser.id
    : undefined;

  return Transaction.getCategoryTotals({ user_id });
}

function getMonthlyTrends(requestingUser, months = 6) {
  const user_id = requestingUser.role !== 'admin'
    ? requestingUser.id
    : undefined;

  return Transaction.getMonthlyTrends({ user_id, months });
}

function getRecentActivity(requestingUser, limit = 5) {
  const user_id = requestingUser.role !== 'admin'
    ? requestingUser.id
    : undefined;

  return Transaction.getRecentActivity({ user_id, limit });
}

function getFullDashboard(requestingUser) {
  return {
    summary:         getSummary(requestingUser),
    category_totals: getCategoryTotals(requestingUser),
    monthly_trends:  getMonthlyTrends(requestingUser),
    recent_activity: getRecentActivity(requestingUser),
  };
}

module.exports = {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentActivity,
  getFullDashboard,
};