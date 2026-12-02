'use strict';

const dashboard = require('../stock/stock.service');
const { ApiError } = require('../../util/api-error');

// dashboard tồn kho tổng quan theo năm có kèm theo từng tháng theo năm
async function DashboardStatusInStock(req, res) {
    res.json(await dashboard.DashboardStatusInStock());
}
//dashboard chi tiết tồn kho theo từng lô hàng
async function DetailInStock(req, res) {
    res.json(await dashboard.DetailInStock());
}
module.exports = { DashboardStatusInStock, DetailInStock };