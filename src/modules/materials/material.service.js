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
function logAssignment(actor, actionKey, goodsNo, previous, keeperEmpNo, actedAt, query) {
  return shared.logActivity({
    userId: actor.id, userName: actor.name, actionKey, actedAt,
    detail: JSON.stringify({ goodsNo, previous, keeperEmpNo }),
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
   * @param {object} dto - { goodsNo, keeperEmpNo, note? }
   * @param {object} actor - Session người gọi (MANAGER)
   * @returns {Promise<{material: object}>} Dòng active sau khi gán (full shape)
   * @throws {ApiError} goods_not_found / invalid_material (goods ngoài
   *   eligibility M1..M6 / A2) / invalid_keeper (400)
   */
  async assignMaterialKeeper(dto, actor) {
    const goodsOk = await MaterialRepository.validateGoods(dto.goodsNo);
    if (!goodsOk) err('goods_not_found', 400);
    // 2026-10-21 (change request): harden eligibility — goods ngoài
    // M1..M6 / A2 bị reject ở BE (regex goods_no /^(M[1-6]|A2)/ trong
    // query), không chỉ phụ thuộc FE.
    const eligibleOk = await MaterialRepository.validateGoodsEligible(
      dto.goodsNo
    );
    if (!eligibleOk) err('invalid_material', 400);
    const keeperOk = await MaterialRepository.validateKeeper(dto.keeperEmpNo);
    if (!keeperOk) err('invalid_keeper', 400);

    const material = await MaterialRepository.assign({
      id: genId('kma'),
      goodsNo: dto.goodsNo,
      keeperEmpNo: dto.keeperEmpNo,
      assignedByEmpNo: actor.empNo,
      assignedAt: new Date().toISOString(),
      note: dto.note ?? null,
    }, undefined, logAssignment.bind(null, actor, 'actAssignMaterial'));
    if (!material) err('goods_not_found', 400);
    return { material };
  }

  /**
    * Gán / đổi thủ kho NPL hàng loạt — validate keeper trước rồi gán tất
    * cả goods trong mảng trong 1 transaction (dùng assignSteps của repository).
    * Goods không tồn tại / ngoài eligibility được bỏ qua (tương đối chấp nhận
    * được cho bulk — không fail nửa chừng).
    *
    * @param {{ goodsNos: string[], keeperEmpNo: string, note?: string }} dto
    * @param {object} actor - Session người gọi (MANAGER)
    * @returns {Promise<{updated: number, materials: object[]}>} số dòng và danh sách NPL sau gán
    * @throws {ApiError} invalid_keeper (400) / goods_list_empty (400)
    */
  async bulkAssignMaterialKeeper(dto, actor) {
    const goodsNos = Array.isArray(dto.goodsNos) ? dto.goodsNos : [];
    if (goodsNos.length === 0) err('goods_list_empty', 400);
    const keeperOk = await MaterialRepository.validateKeeper(dto.keeperEmpNo);
    if (!keeperOk) err('invalid_keeper', 400);

    const now = new Date().toISOString();
    // Dedupe TRƯỚC khi sinh id để mỗi goods có đúng 1 dòng assignment
    // mới; id sinh tại service (refactor 2026-10-26) — repository không
    // phụ thuộc ngược service layer, cùng thứ tự goodsNos đã dedupe.
    const goodsList = [...new Set(goodsNos)];
    const materials = await MaterialRepository.bulkAssign({
      goodsNos: goodsList,
      ids: goodsList.map(() => genId('kma')),
      keeperEmpNo: dto.keeperEmpNo,
      assignedByEmpNo: actor.empNo,
      assignedAt: now,
      note: dto.note ?? null,
    }, logAssignment.bind(null, actor, 'actBulkAssignMaterial'));
    const updated = materials.length;
    return { updated, materials };
  }

  /**
   * GET /materials/:goodsNo/history — { items } (assigned_at DESC).
  * @param {string} goodsNo - Mã goods cần xem lịch sử phân công
  * @returns {Promise<{items: object[]}>}
  * @throws {ApiError} goods_not_found (404)
  */
  async materialHistory(goodsNo) {
    const goodsOk = await MaterialRepository.validateGoods(goodsNo);
    if (!goodsOk) err('goods_not_found', 404);
    return { items: await MaterialRepository.history(goodsNo) };
  }

  /**
   * NPL active theo thủ kho — cho Profile + Manager Keeper Detail.
   * items: [{ goodsNo, goodsName, keeperEmpNo, keeperName, assignedAt }].
   * @param {string} empNo - Mã nhân sự thủ kho
   * @returns {Promise<{items: object[]}>} Chỉ các dòng chưa có ended_at
   */
  async keeperMaterials(empNo) {
    return { items: await MaterialRepository.activeByKeeper(empNo) };
  }

  /**
   * Bỏ phân công hiện tại và ghi lịch sử trong cùng transaction.
   * @param {object} dto - { goodsNo, keeperEmpNo }
   * @param {object} actor - Session người gọi (MANAGER)
   * @returns {Promise<{material: object|null}>} Dòng vừa ended (hoặc null nếu hết active)
   * @throws {ApiError} goods_not_found (400) / no_active_assignment (404)
   */
  async endMaterialAssignment(dto, actor) {
    const goodsOk = await MaterialRepository.validateGoods(dto.goodsNo);
    if (!goodsOk) err('goods_not_found', 400);
    return db.withTransaction(async (query) => {
      const previous = await MaterialRepository.endAssignment(dto.goodsNo, dto.keeperEmpNo, query);
      if (!previous) err('no_active_assignment', 404);
      await logAssignment(actor, 'actRemoveMaterial', dto.goodsNo, previous, null, new Date().toISOString(), query);
      return { material: await MaterialRepository.byGoods(dto.goodsNo, query) };
    });
  }
}

module.exports = new MaterialServices();
module.exports.MaterialServices = MaterialServices;
