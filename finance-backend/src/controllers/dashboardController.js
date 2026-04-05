const dashService = require('../services/dashboardService');

function getDashboard(req, res, next) {
  try {
    const data = dashService.getFullDashboard(req.user);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

function getSummary(req, res, next) {
  try {
    const data = dashService.getSummary(req.user);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

function getCategoryTotals(req, res, next) {
  try {
    const data = dashService.getCategoryTotals(req.user);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

function getMonthlyTrends(req, res, next) {
  try {
    const months = parseInt(req.query.months) || 6;
    const data   = dashService.getMonthlyTrends(req.user, months);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

function getRecentActivity(req, res, next) {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const data  = dashService.getRecentActivity(req.user, limit);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

module.exports = {
  getDashboard,
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentActivity,
};