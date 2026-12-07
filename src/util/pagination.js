'use strict';

const db = require('../config/db');

// Đọc số nguyên dương và áp dụng giới hạn mặc định.
function positiveInt(value, fallback, max = Number.MAX_SAFE_INTEGER) {
  if (value == null || value === '') return fallback;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Error('Invalid pagination number');
  }
  return Math.min(number, max);
}

// Cache ngắn hạn cho câu đếm: cùng bộ lọc trong vài chục giây thì dùng lại tổng
// số dòng, tránh đếm lại một bảng lớn mỗi lần đổi trang.
const countCache = new Map();
const COUNT_CACHE_MAX = 200;

// Đọc tổng số dòng đã cache, bỏ qua mục hết hạn.
function readCountCache(key, now) {
  const hit = countCache.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= now) {
    countCache.delete(key);
    return null;
  }
  return hit.totalItems;
}

// Ghi tổng số dòng vào cache kèm hạn dùng.
function writeCountCache(key, totalItems, ttlMs, now) {
  if (countCache.size >= COUNT_CACHE_MAX) {
    for (const [cachedKey, value] of countCache) {
      if (value.expiresAt <= now) countCache.delete(cachedKey);
    }
    if (countCache.size >= COUNT_CACHE_MAX) countCache.clear();
  }
  countCache.set(key, { totalItems, expiresAt: now + ttlMs });
}

// Lấy trang kết quả và đếm số dòng theo cùng câu SELECT.
// option: query hint gắn cuối mỗi câu lệnh, ví dụ 'OPTION (RECOMPILE)' khi bộ lọc
// tham số làm SQL Server chọn plan kém.
// countCacheKey + countCacheTtlMs: bật cache cho câu đếm khi câu đếm tốn kém mà
// dữ liệu không đổi từng giây.
// onlyCount: bỏ câu lấy trang, chỉ trả tổng số dòng (dùng cho request đếm nền).
async function pagination({
  query, params = [], page, pageSize, orderBy = '(SELECT NULL)',
  count = true, distinctBy, withSql = '', parallel = false, executeQuery = db.query, option = '',
  countCacheKey, countCacheTtlMs = 0, onlyCount = false,
}) {
  const currentPage = positiveInt(page, 1);
  const limit = positiveInt(pageSize, 20, 500);
  const offset = (currentPage - 1) * limit;
  if (!Number.isSafeInteger(offset)) throw new Error('Pagination offset is too large');
  if (typeof query !== 'string' || !query.trim()) throw new Error('SQL query is required');
  if (typeof orderBy !== 'string' || !orderBy.trim()) throw new Error('ORDER BY is required');
  if (option && !/^OPTION\s*\([A-Za-z0-9_ ,()]+\)$/i.test(option)) {
    throw new Error('Invalid SQL option hint');
  }
  const hint = option ? ` ${option}` : '';

  const base = query.trim().replace(/;+\s*$/, '');
  const from = `FROM (${base}) AS pg_source`;
  const pg = db.getDialect() === 'pg';
  const countFunction = pg ? 'COUNT' : 'COUNT_BIG';
  const totalAlias = pg ? '"totalItems"' : '[totalItems]';
  if (distinctBy !== undefined && !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(distinctBy)) {
    throw new Error('Invalid distinct count column');
  }
  const distinctCount = distinctBy
    ? `, COUNT(DISTINCT pg_source.${pg ? '"' + distinctBy + '"' : '[' + distinctBy + ']'}) AS ${pg ? '"totalDistinct"' : '[totalDistinct]'}`
    : '';
  // Đọc dữ liệu trang theo thứ tự và số dòng đã tính.
  const fetchPage = () => executeQuery(`
    ${withSql}
    SELECT *
    ${from}
    ORDER BY ${orderBy}
    OFFSET ? ROWS FETCH NEXT ? ROWS ONLY${hint};
  `, [...params, offset, limit]);

  const cacheKey = count && countCacheTtlMs > 0 && countCacheKey ? countCacheKey : null;
  const cachedTotal = cacheKey ? readCountCache(cacheKey, Date.now()) : null;
  const countResult = count && cachedTotal === null ? executeQuery(`
    ${withSql}
    SELECT ${countFunction}(*) AS ${totalAlias}${distinctCount}
    ${from}${hint};
  `, params) : null;
  let totals = null;
  let pageResult = null;
  if (onlyCount) {
    totals = countResult ? await countResult : null;
  } else if (parallel) {
    [totals, pageResult] = await Promise.all([countResult, fetchPage()]);
  } else {
    totals = await countResult;
  }

  let totalItems = cachedTotal;
  let totalDistinct = null;
  if (totalItems === null && totals) {
    totalItems = Number(totals.rows[0].totalItems);
    totalDistinct = distinctBy ? Number(totals.rows[0].totalDistinct) : null;
    if (cacheKey && Number.isSafeInteger(totalItems)) {
      writeCountCache(cacheKey, totalItems, countCacheTtlMs, Date.now());
    }
  }
  if ((totalItems !== null && !Number.isSafeInteger(totalItems)) ||
      (totalDistinct !== null && !Number.isSafeInteger(totalDistinct))) {
    throw new Error('Total count exceeds safe JS integer range');
  }

  const data = onlyCount
    ? []
    : totalItems !== null && offset >= totalItems
      ? []
      : (pageResult ?? await fetchPage()).rows;

  return {
    data,
    pagination: {
      page: currentPage,
      pageSize: limit,
      totalItems,
      totalDistinct,
      totalPages: totalItems === null ? null : Math.ceil(totalItems / limit),
      hasNextPage: totalItems === null ? data.length === limit : offset + limit < totalItems,
      hasPreviousPage: currentPage > 1,
    },
  };
}

module.exports = pagination;
