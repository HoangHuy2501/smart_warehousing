'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

// Thay kết nối BI và hàm chạy SQL trước khi nạp repository (repository destructure
// các hàm này ngay lúc require).
const biConfig = require('../src/config/db-giBI.config');
const dbCore = require('../src/config/db');
const calls = [];

biConfig.getPool = async () => ({ request: () => ({}) });
dbCore.executeSqlServerRequest = async (request, text, params = []) => {
  assert.equal((text.match(/\?/g) ?? []).length, params.length);
  calls.push({ text, params });
  if (text.includes('[totalItems]')) return { rows: [{ totalItems: 3 }] };
  if (text.includes('OFFSET')) return { rows: [{ 'Mat No.': 'M30101L00009' }] };
  return { rows: [] };
};

const stock = require('../src/modules/stock/stock.repository');

test('bấm một nhóm NPL thì bảng tồn kho chỉ lấy đúng nhóm đó', async () => {
  calls.length = 0;
  const out = await stock.DetailInStock({ page: 1, pageSize: 20, matGroup: 'M3' });

  const count = calls.find(({ text }) => text.includes('[totalItems]'));
  const page = calls.find(({ text }) => text.includes('OFFSET'));
  for (const { text, params } of [count, page]) {
    assert.match(text, /and left\(st\.goods_no, 2\) = \?/);
    assert.equal(params[0], 'M3');
  }
  assert.deepEqual(count.params, ['M3', null, null, null, null, null]);
  assert.deepEqual(page.params, ['M3', null, null, null, null, null, 0, 20]);
  assert.equal(out.pagination.totalItems, 3);
  assert.deepEqual(out.data, [{ 'Mat No.': 'M30101L00009' }]);
});

test('không truyền nhóm NPL thì giữ nguyên toàn bộ M1–M6', async () => {
  calls.length = 0;
  await stock.DetailInStock({ page: 2, pageSize: 20, keyword: 'M3' });

  const count = calls.find(({ text }) => text.includes('[totalItems]'));
  assert.doesNotMatch(count.text, /left\(st\.goods_no, 2\) = \?/);
  assert.deepEqual(count.params, ['%M3%', '%M3%', '%M3%', '%M3%', '%M3%']);
});

test('controller chuẩn hoá chữ hoa và chặn nhóm NPL không hợp lệ', async (t) => {
  const service = require('../src/modules/stock/stock.service');
  const controller = require('../src/modules/dashboard/stock-dashboard.controller');
  const original = service.DetailInStock;
  let received;
  service.DetailInStock = async (filters) => {
    received = filters;
    return { data: [], pagination: { page: 1 } };
  };
  t.after(() => { service.DetailInStock = original; });

  let payload;
  await controller.DetailInStock(
    { query: { page: '1', matGroup: 'm3' } },
    { json: (body) => { payload = body; } },
  );
  assert.equal(received.matGroup, 'M3');
  assert.deepEqual(payload, { data: [], pagination: { page: 1 } });

  await controller.DetailInStock({ query: { page: '1' } }, { json: () => {} });
  assert.equal(received.matGroup, null);

  for (const matGroup of ['M7', 'M', 'M33', 'm 3', '']) {
    await assert.rejects(
      () => controller.DetailInStock({ query: { page: '1', matGroup } }, { json: () => {} }),
      (error) => error.message === 'invalid_mat_group' && error.httpStatus === 400,
    );
  }
});
