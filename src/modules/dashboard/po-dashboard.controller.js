'use strict';

const dashboard = require('../po/po.repository');
const { ApiError } = require('../../util/api-error');
const { monthRange } = require('../../util/month-range');

// dashboard xu hướng nhập hàng qua hàng tháng
async function DashboardPoReceipt(req, res) {
    res.json(await dashboard.DashboardPoReceipt());
}

// Đọc year/month của query thành khoảng ngày để lọc bảng theo tháng.
// Không truyền gì → null (giữ cửa sổ 5 tháng gần nhất).
function readMonthRange({ year, month }) {
    if (year === undefined && month === undefined) return null;
    const isDigits = (value) => typeof value === 'string' && /^\d+$/.test(value);
    if (!isDigits(year) || !isDigits(month)) {
        throw new ApiError('invalid_period', 400);
    }
    const range = monthRange(Number(year), Number(month));
    if (!range) {
        throw new ApiError('invalid_period', 400);
    }
    return range;
}

// Đọc cờ true/false của query; bỏ trống thì dùng giá trị mặc định.
function readFlag(value, fallback) {
    if (value === undefined) return fallback;
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
    throw new ApiError('invalid_flag', 400);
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
    const range = readMonthRange(req.query);
    const count = readFlag(req.query.count, true);
    const onlyCount = readFlag(req.query.countOnly, false);
    if (onlyCount && !count) {
        throw new ApiError('invalid_flag', 400);
    }
    const { data, pagination } = await dashboard.DashboardDetailPoReceipt({
        page, pageSize, keyword, monthRange: range, count, onlyCount,
    });
    res.json({ data: data.map(({ notice_detail_id, ...row }) => row), pagination });
}

module.exports = { DashboardPoReceipt, DashboardDetailPoReceipt };
