/**
 * SERVICE PHÂN CÔNG THỦ KHO NPL — MaterialServices (singleton), bảng
 * whs_keeper_material_assignment. Vai trò trong kiến trúc: tầng business
 * logic của domain phân công thủ kho nguyên phụ liệu — gọi MaterialModel
 * singleton, KHÔNG chứa HTTP handler hay SQL thô (SQL nằm ở
 * modules/materials/material.repository.js).
 *
 * Phân công hiện tại nằm trong whs_keeper_material_assignment. Thay đổi ghi vào whs_activity.
 */

'use strict';

const { err, genId, shared } = require('../../shared/shared');
/** @type {import('./material.repository').MaterialModel} */
const MaterialRepository = require('./material.repository');
const db = require('../../config/db');

// Lưu thay đổi phân công và dữ liệu trước đó để dựng lại lịch sử.
function logAssignment(actor, actionKey, goodsType, previous, keeperEmpNo, actedAt, query) {
  return shared.logActivity({
    userId: actor.id, userName: actor.name, actionKey, actedAt,
    detail: JSON.stringify({ goodsType, previous, keeperEmpNo }),
  }, query);
}

class MaterialServices {
  /**
   * GET /materials — { items, total, page, pageSize } (luôn phân trang).
   * @param {object} query - { search?, page?, pageSize? }
   * @returns {Promise<{items: object[], total: number, page: number, pageSize: number}>}
   */
  async listMaterials(query) {
    const search = String(query.search || '').trim();
    const page = Math.max(1, Number.parseInt(String(query.page), 10) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, Number.parseInt(String(query.pageSize), 10) || 10)
    );
    const { rows, total } = await MaterialRepository.listPaged({
      search: search || null,
      page,
      pageSize,
    });
    return { items: rows, total, page, pageSize };
  }

  /**
   * Gán / đổi thủ kho NPL — validate goods (t8_bas_goods) + keeper
   * (whs_user_role KEEPER active, không khóa) rồi mới ghi. assigned_by
   * lấy từ actor (req.actor.empNo), không tin FE.
   *
   * Ghi phân công và nhật ký trong cùng transaction.
   *
   * @param {object} dto - { goodsType, keeperEmpNo, note? }
   * @param {object} actor - Session người gọi (MANAGER)
   * @returns {Promise<{material: object}>} Dòng active sau khi gán (full shape)
   * @throws {ApiError} goods_type_not_found / invalid_material (goods ngoài
   *   eligibility M1..M6 / A2) / invalid_keeper (400)
   */
  async assignMaterialKeeper(dto, actor) {
    return db.withTransaction(async (query) => {
      const context = await MaterialRepository.assignmentContext(dto.goodsType, dto.keeperEmpNo, query);
      if (!context) err('goods_type_not_found', 400);
      if (!context.eligible) err('invalid_material', 400);
      if (!context.validKeeper) err('invalid_keeper', 400);
      const material = await this.#saveAssignment(context, dto, actor, 'actAssignMaterial', query);
      return { material };
    });
  }

  // Gán nhiều NPL với cùng quy tắc kiểm tra và ghi nhật ký.
  async bulkAssignMaterialKeeper(dto, actor) {
    const goodsTypes = Array.isArray(dto.goodsTypes) ? [...new Set(dto.goodsTypes)].sort() : [];
    if (!goodsTypes.length) err('goods_list_empty', 400);
    if (!await MaterialRepository.validateKeeper(dto.keeperEmpNo)) err('invalid_keeper', 400);
    return db.withTransaction(async (query) => {
      const materials = [];
      for (const goodsType of goodsTypes) {
        const context = await MaterialRepository.assignmentContext(goodsType, dto.keeperEmpNo, query);
        if (!context?.eligible) continue;
        if (!context.validKeeper) err('invalid_keeper', 400);
        materials.push(await this.#saveAssignment(context, dto, actor, 'actBulkAssignMaterial', query));
      }
      return { updated: materials.length, materials };
    });
  }

  // Chọn đúng một lệnh ghi và dùng kết quả OUTPUT cho phản hồi.
  async #saveAssignment(context, dto, actor, actionKey, query) {
    const { goodsType, goodsTypeDesc, keeperName, assignmentId, keeperEmpNo, assignedByEmpNo, assignedAt, note } = context;
    const previous = assignmentId ? { assignmentId, keeperEmpNo, assignedByEmpNo, assignedAt, note } : null;
    const now = new Date().toISOString();
    const values = { goodsType, keeperEmpNo: dto.keeperEmpNo, assignedByEmpNo: actor.empNo,
      assignedAt: now, note: dto.note ?? null };
    const saved = assignmentId
      ? await MaterialRepository.updateAssignment(assignmentId, values, query)
      : await MaterialRepository.insertAssignment({ ...values, id: genId('kma') }, query);
    if (!saved) err('no_active_assignment', 404);
    await logAssignment(actor, actionKey, goodsType, previous, dto.keeperEmpNo, now, query);
    return { goodsType, goodsTypeDesc, keeperName, keeperEmpNo: dto.keeperEmpNo,
      assignedAt: saved.assignedAt, isAssigned: true };
  }

  /**
   * GET /materials/:goodsType/history — { items } (assigned_at DESC).
  * @param {string} goodsType - Mã loại NPL cần xem lịch sử phân công
  * @returns {Promise<{items: object[]}>}
  * @throws {ApiError} goods_type_not_found (404)
  */
  async materialHistory(goodsType) {
    const goodsOk = await MaterialRepository.validateGoodsType(goodsType);
    if (!goodsOk) err('goods_type_not_found', 404);
    return { items: await MaterialRepository.history(goodsType) };
  }

  /**
   * NPL active theo thủ kho — cho Profile + Manager Keeper Detail.
   * items: [{ goodsType, goodsTypeDesc, keeperEmpNo, keeperName, assignedAt }].
   * @param {string} empNo - Mã nhân sự thủ kho
   * @returns {Promise<{items: object[]}>} Chỉ các dòng chưa có ended_at
   */
  async keeperMaterials(empNo) {
    return { items: await MaterialRepository.activeByKeeper(empNo) };
  }

  /**
   * Bỏ phân công hiện tại và ghi lịch sử trong cùng transaction.
   * @param {object} dto - { goodsType, keeperEmpNo }
   * @param {object} actor - Session người gọi (MANAGER)
   * @returns {Promise<{material: object|null}>} Dòng vừa ended (hoặc null nếu hết active)
   * @throws {ApiError} goods_type_not_found (400) / no_active_assignment (404)
   */
  async endMaterialAssignment(dto, actor) {
    return db.withTransaction(async (query) => {
      const context = await MaterialRepository.assignmentContext(dto.goodsType, dto.keeperEmpNo, query);
      if (!context) err('goods_type_not_found', 400);
      const { goodsType, goodsTypeDesc, assignmentId, keeperEmpNo, assignedByEmpNo, assignedAt, note } = context;
      if (!assignmentId || !context.isRequestedKeeper) err('no_active_assignment', 404);
      const now = new Date().toISOString();
      const saved = await MaterialRepository.deleteAssignment(assignmentId, keeperEmpNo, query);
      if (!saved) err('no_active_assignment', 404);
      const previous = { assignmentId, keeperEmpNo, assignedByEmpNo, assignedAt, note };
      await logAssignment(actor, 'actRemoveMaterial', goodsType, previous, null, now, query);
      return { material: { goodsType, goodsTypeDesc, keeperEmpNo: null, keeperName: null, assignedAt: null, isAssigned: false } };
    });
  }
}

module.exports = new MaterialServices();
module.exports.MaterialServices = MaterialServices;
