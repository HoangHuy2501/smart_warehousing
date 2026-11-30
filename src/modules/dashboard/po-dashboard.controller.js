'use strict';

const dashboard = require('../po/po.repository');

// dashboard xu hướng nhập hàng qua hàng tháng
async function DashboardPoReceipt(req, res) {
    res.json(await dashboard.DashboardPoReceipt());
}

//bảng chi tiết nhập hàng
async function DashboardDetailPoReceipt(req, res) {
    res.json(await dashboard.DashboardDetailPoReceipt());
}

module.exports = { DashboardPoReceipt, DashboardDetailPoReceipt };
