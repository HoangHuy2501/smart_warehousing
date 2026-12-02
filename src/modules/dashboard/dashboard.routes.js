'use strict';

const overviewController = require('./overview.controller');
const itDashboard = require('./it-dashboard.controller');
const poDashboard = require('./po-dashboard.controller');
const stockDashboard = require('./stock-dashboard.controller');
const dashboard = require('./dashboard.controller');
const { requireAuth, requireManager, requireIt } = require('../../middleware/auth.middleware');
const { asyncHandler } = require('../../util/async-handler');
const { limitSqlReads } = require('../../middleware/sql-load.middleware');

// Đăng ký API giám sát vận hành và middleware kiểm tra quyền.
module.exports = function registerDashboardRoutes(router) {
  router.get('/it/workers', requireAuth, requireIt, asyncHandler(itDashboard.workers));

  router.get('/it/audit', requireAuth, requireIt, limitSqlReads(itDashboard.audit));
  // dashboard po
  router.get('/DashboardPoReceipt', requireAuth, limitSqlReads(poDashboard.DashboardPoReceipt));
  router.get('/DashboardDetailPoReceipt', requireAuth, limitSqlReads(poDashboard.DashboardDetailPoReceipt));
  // dashboard stock
  router.get('/DashboardStatusInStock', requireAuth, limitSqlReads(stockDashboard.DashboardStatusInStock));
  router.get('/DetailInStock', requireAuth, limitSqlReads(stockDashboard.DetailInStock));
  // dashboard tổng quan
  router.get('/DashboardCountStatusPOAndStock', requireAuth, limitSqlReads(dashboard.DashboardCountStatusPOAndStock));
  router.post(
    '/reset',
    requireAuth,
    requireManager,
    asyncHandler(overviewController.reset)
  );
};
