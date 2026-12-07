/**
 * Controller LÔ HÀNG — kiến trúc Kanban (controller mỏng).
 *
 * Vai trò module: controller mỏng — đọc params/body → gọi service
 * singleton → tạo HTTP response, không chứa business logic hay SQL.
 * Domain phụ trách: lô hàng (whs_slot_allocation) — gán kệ
 * (assignShelf), nhận quyết định IQC (injectDecision), di chuyển lô
 * (moveLot), hoàn tác gán kệ (undoLot).
 * Lỗi async do asyncHandler ở routes chuyển sang error.middleware để
 * giữ nguyên error shape { error: { code, ... } }.
 */

'use strict';

const LotService = require('./lot.service');
const { bindActor } = require('../../shared/bind-actor');

// ---- LO HANG (whs_slot_allocation) ----

// Xử lý yêu cầu gán dòng PO vào kệ.
const assignShelf = async (req, res) => {
  bindActor(req);
  res.status(201).json(await LotService.assignShelf(req.body));
};

// Gửi kết quả IQC thủ công đến service.
const injectDecision = async (req, res) => {
  bindActor(req);
  res.status(201).json(await LotService.injectIqcResult(req.params.id, req.body));
};

// Xử lý yêu cầu chuyển lô sang kệ khác.
const moveLot = async (req, res) => {
  bindActor(req);
  await LotService.moveLot(req.params.id, req.body);
  res.status(201).json({ ok: true });
};
// Xử lý yêu cầu hoàn tác gán lô.
const undoLot = async (req, res) => {
  bindActor(req);
  res.status(200).json(await LotService.undoAssign(req.params.id, req.body));
};

// Lấy danh sách kệ để gán lô hàng vào kệ.
const listSlotsForLot = async (req, res) => {
  bindActor(req);
  const result = await LotService.listSlotsForLot(req.body.actorId);
  res.json(result);
};
module.exports = { assignShelf, injectDecision, moveLot, undoLot, listSlotsForLot };
