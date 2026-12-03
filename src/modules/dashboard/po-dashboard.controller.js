'use strict';

const dashboard = require('../po/po.repository');
const { ApiError } = require('../../util/api-error');

// dashboard xu hướng nhập hàng qua hàng tháng
async function DashboardPoReceipt(req, res) {
    res.json(await dashboard.DashboardPoReceipt());
}

// Trả chi tiết tạm nhập theo trang và bỏ cột sắp xếp nội bộ.
async function DashboardDetailPoReceipt(req, res) {
    const { page, pageSize, keyword } = req.query;
    for (const value of [page, pageSize]) {
        if (value !== undefined && (typeof value !== 'string' || !/^\d+$/.test(value) ||
            !Number.isSafeInteger(Number(value)) || Number(value) < 1)) {
            throw new ApiError('invalid_pagination', 400);
        }
    }
    if ((Number(page ?? 1) - 1) * Math.min(Number(pageSize ?? 20), 500) > Number.MAX_SAFE_INTEGER) {
        throw new ApiError('invalid_pagination', 400);
    }
    const { data, pagination } = await dashboard.DashboardDetailPoReceipt({ page, pageSize, keyword });
    res.json({ data: data.map(({ notice_detail_id, ...row }) => row), pagination });
}

module.exports = { DashboardPoReceipt, DashboardDetailPoReceipt };
