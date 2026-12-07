'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/config/db');
const { monthRange } = require('../src/util/month-range');

// Ghi lại các câu SQL đã phát sinh để kiểm tra bộ lọc tháng.
function mockQueries(t) {
  const calls = [];
  t.mock.method(db, 'getMode', () => 'sqlserver');
  t.mock.method(db, 'getDialect', () => 'mssql');
  t.mock.method(db, 'query', async (sql, params = []) => {
    assert.equal((sql.match(/\?/g) ?? []).length, params.length);
    calls.push({ sql, params });
    if (sql.includes('[totalItems]')) return { rows: [{ totalItems: 2 }] };
    if (sql.includes('OFFSET')) return { rows: [{ Style: 'S27' }] };
    return { rows: [] };
  });
  return calls;
}

test('một tháng cụ thể được chuyển thành khoảng [đầu tháng, đầu tháng sau)', () => {
  assert.deepEqual(monthRange(2026, 11), { start: '2026-11-01', end: '2026-12-01' });
  assert.deepEqual(monthRange(2026, 12), { start: '2026-12-01', end: '2027-01-01' });
  assert.equal(monthRange(2026, 13), null);
  assert.equal(monthRange(2026, 0), null);
  assert.equal(monthRange(1500, 11), null);
  assert.equal(monthRange(2026.5, 11), null);
  assert.equal(monthRange('2026', 11), null);
});

test('click một cột tháng thì bảng chi tiết chỉ lấy dòng của tháng đó', async (t) => {
  const calls = mockQueries(t);
  const { PoModel } = require('../src/modules/po/po.repository');
  const repo = new PoModel();

  const result = await repo.DashboardDetailPoReceipt({
    page: 1, pageSize: 20, monthRange: { start: '2026-11-01', end: '2026-12-01' },
  });

  assert.equal(calls.length, 2);
  const count = calls.find(({ sql }) => sql.includes('[totalItems]'));
  const page = calls.find(({ sql }) => sql.includes('OFFSET'));
  for (const { sql, params } of [count, page]) {
    assert.match(sql, /n1\.sheet_date >= CAST\(\? AS DATE\)/);
    assert.match(sql, /n1\.sheet_date <  CAST\(\? AS DATE\)/);
    assert.doesNotMatch(sql, /DATEDIFF\(MONTH, 0, GETDATE\(\)\) - 4/);
    assert.match(sql, /OPTION \(RECOMPILE\)/);
    assert.deepEqual(params.slice(0, 2), ['2026-11-01', '2026-12-01']);
    assert.deepEqual(params.slice(2, 6), [null, null, null, null]);
  }
  assert.deepEqual(count.params, ['2026-11-01', '2026-12-01', null, null, null, null]);
  assert.deepEqual(page.params, ['2026-11-01', '2026-12-01', null, null, null, null, 0, 20]);
  assert.equal(result.pagination.totalItems, 2);
});

test('không truyền tháng thì giữ nguyên cửa sổ 5 tháng gần nhất', async (t) => {
  const calls = mockQueries(t);
  const { PoModel } = require('../src/modules/po/po.repository');
  const repo = new PoModel();

  await repo.DashboardDetailPoReceipt({ page: 1, pageSize: 20 });

  const count = calls.find(({ sql }) => sql.includes('[totalItems]'));
  assert.match(count.sql, /DATEADD\(MONTH, DATEDIFF\(MONTH, 0, GETDATE\(\)\) - 4, 0\)/);
  assert.doesNotMatch(count.sql, /CAST\(\? AS DATE\)/);
  assert.deepEqual(count.params, [null, null, null, null]);
});

test('câu đếm được cache ngắn hạn khi đổi trang trong cùng tháng', async (t) => {
  const calls = mockQueries(t);
  const { PoModel } = require('../src/modules/po/po.repository');
  const repo = new PoModel();
  const filters = { pageSize: 20, monthRange: { start: '2026-09-01', end: '2026-10-01' } };

  await repo.DashboardDetailPoReceipt({ ...filters, page: 1 });
  await repo.DashboardDetailPoReceipt({ ...filters, page: 2 });

  assert.equal(calls.filter(({ sql }) => sql.includes('[totalItems]')).length, 1);
  assert.equal(calls.filter(({ sql }) => sql.includes('OFFSET')).length, 2);
});

test('count=false chỉ lấy trang, không chạy câu đếm', async (t) => {
  const calls = mockQueries(t);
  const { PoModel } = require('../src/modules/po/po.repository');
  const repo = new PoModel();

  const out = await repo.DashboardDetailPoReceipt({
    page: 1, pageSize: 20, monthRange: { start: '2026-08-01', end: '2026-09-01' }, count: false,
  });

  assert.equal(calls.length, 1);
  assert.match(calls[0].sql, /OFFSET/);
  assert.equal(out.pagination.totalItems, null);
  assert.equal(out.pagination.totalPages, null);
});

test('countOnly=true chỉ đếm và trả data rỗng', async (t) => {
  const calls = mockQueries(t);
  const { PoModel } = require('../src/modules/po/po.repository');
  const repo = new PoModel();

  const out = await repo.DashboardDetailPoReceipt({
    page: 1, pageSize: 20, monthRange: { start: '2026-07-01', end: '2026-08-01' }, onlyCount: true,
  });

  assert.equal(calls.length, 1);
  assert.match(calls[0].sql, /\[totalItems\]/);
  assert.deepEqual(out.data, []);
  assert.equal(out.pagination.totalItems, 2);
});

test('controller đọc year/month và chặn tham số tháng không hợp lệ', async (t) => {
  const repo = require('../src/modules/po/po.repository');
  const controller = require('../src/modules/dashboard/po-dashboard.controller');
  const original = repo.DashboardDetailPoReceipt;
  let received;
  repo.DashboardDetailPoReceipt = async (filters) => {
    received = filters;
    return { data: [], pagination: { page: 1 } };
  };
  t.after(() => { repo.DashboardDetailPoReceipt = original; });

  let payload;
  await controller.DashboardDetailPoReceipt(
    { query: { page: '2', pageSize: '10', keyword: ' m1 ', year: '2026', month: '11' } },
    { json: (body) => { payload = body; } },
  );
  assert.deepEqual(received.monthRange, { start: '2026-11-01', end: '2026-12-01' });
  assert.deepEqual(received, {
    page: '2', pageSize: '10', keyword: ' m1 ', monthRange: { start: '2026-11-01', end: '2026-12-01' },
    count: true, onlyCount: false,
  });
  assert.deepEqual(payload, { data: [], pagination: { page: 1 } });

  // Cờ count/countOnly đọc được, và không cho phép vừa bỏ đếm vừa chỉ đếm.
  await controller.DashboardDetailPoReceipt(
    { query: { page: '1', count: 'false', countOnly: 'false' } },
    { json: () => {} },
  );
  assert.deepEqual({ count: received.count, onlyCount: received.onlyCount }, { count: false, onlyCount: false });
  await controller.DashboardDetailPoReceipt(
    { query: { page: '1', countOnly: 'true' } },
    { json: () => {} },
  );
  assert.deepEqual({ count: received.count, onlyCount: received.onlyCount }, { count: true, onlyCount: true });

  // Chỉ gửi month, tháng ngoài 1–12 hoặc năm không phải 4 chữ số đều bị từ chối.
  for (const query of [{ month: '11' }, { year: '2026' }, { year: '2026', month: '13' }, { year: '26', month: '11' }]) {
    await assert.rejects(
      () => controller.DashboardDetailPoReceipt({ query }, { json: () => {} }),
      (error) => error.message === 'invalid_period' && error.httpStatus === 400,
    );
  }
  for (const query of [{ count: 'maybe' }, { count: 'false', countOnly: 'true' }]) {
    await assert.rejects(
      () => controller.DashboardDetailPoReceipt({ query }, { json: () => {} }),
      (error) => error.message === 'invalid_flag' && error.httpStatus === 400,
    );
  }
});
