'use strict';

const dashboard = require('../stock/stock.service');
const { ApiError } = require('../../util/api-error');

// dashboard tồn kho tổng quan theo năm có kèm theo từng tháng theo năm
async function DashboardStatusInStock(req, res) {
    res.json(await dashboard.DashboardStatusInStock());
}
//dashboard chi tiết tồn kho theo từng lô hàng
async function DetailInStock(req, res) {
    const { page, pageSize, keyword, matGroup } = req.query;
    for (const value of [page, pageSize]) {
        if (value !== undefined && (typeof value !== 'string' || !/^\d+$/.test(value) ||
            !Number.isSafeInteger(Number(value)) || Number(value) < 1)) {
            throw new ApiError('invalid_pagination', 400);
        }
    }
    if ((Number(page ?? 1) - 1) * Math.min(Number(pageSize ?? 20), 500) > Number.MAX_SAFE_INTEGER) {
        throw new ApiError('invalid_pagination', 400);
    }
    // Nhóm NPL chỉ nhận M1–M6 (bấm vào một vòng tròn ở dashboard tồn kho).
    let group = null;
    if (matGroup !== undefined) {
        if (typeof matGroup !== 'string' || !/^M[1-6]$/i.test(matGroup)) {
            throw new ApiError('invalid_mat_group', 400);
        }
        group = matGroup.toUpperCase();
    }
    res.json(await dashboard.DetailInStock({ page, pageSize, keyword, matGroup: group }));
}
module.exports = { DashboardStatusInStock, DetailInStock };