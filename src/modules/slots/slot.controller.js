/**
 * Controller KỆ HÀNG — kiến trúc Kanban (controller mỏng).
 *
 * Vai trò module: controller mỏng — đọc params/body → gọi service
 * singleton → tạo HTTP response, không chứa business logic hay SQL.
 * Domain phụ trách: kệ hàng (whs_slots) — tạo kệ (createSlot), gán
 * thủ kho (assignKeeper), cập nhật kệ (updateSlot), ghi log in QR
 * (logQrPrint).
 * Lỗi async do asyncHandler ở routes chuyển sang error.middleware để
 * giữ nguyên error shape { error: { code, ... } }.
 */

'use strict';

const SlotService = require('./slot.service');
const { bindActor } = require('../../shared/bind-actor');

// ---- KE HANG (whs_slots) ----

// Xử lý yêu cầu tạo kệ mới.
const createSlot = async (req, res) => {
  bindActor(req);
  const result = await SlotService.createSlot(req.body);
  const partial = req.body.mode !== undefined && (result.failed.length || result.pending.length);
  res.status(partial ? 200 : 201).json(result);
};

// Gán thủ kho phụ trách kệ.
const assignKeeper = async (req, res) => {
  bindActor(req);
  await SlotService.assignKeeper(req.body);
  res.status(201).json({ ok: true });
};

// Xử lý yêu cầu cập nhật kệ.
const updateSlot = async (req, res) => {
  bindActor(req);
  await SlotService.updateSlot(req.params.code, req.body);
  res.json({ ok: true });
};

// Ghi nhận thao tác in QR cho kệ.
const logQrPrint = async (req, res) => {
  bindActor(req);
  await SlotService.logQrPrint(req.body);
  res.status(201).json({ ok: true });
};

// lấy danh sách kệ theo warehouse, row, floor, position, status, keeper, limit, offset
const listSlots = async (req, res) => {
  bindActor(req);
  const result = await SlotService.listSlots();
  res.json(result);
};
// lấy chi tiết kệ theo code
const getSlotDetails = async (req, res) => {
  bindActor(req);
  const result = await SlotService.getSlotDetails(req.params.code);
  res.json(result);
};
module.exports = { createSlot, assignKeeper, updateSlot, logQrPrint, listSlots, getSlotDetails };
