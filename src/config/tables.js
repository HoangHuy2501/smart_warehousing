/**
 * Danh sách tên bảng dùng trong mọi câu SQL của repository (mapping tên
 * logic -> tên thật, gắn tiền tố nếu cần).
 * - T8 mock (business layer chỉ ĐỌC; riêng T8-simulator được ghi):
 *     t8_bas_emp, t8_bas_goods, t8_pur_order1/2, t8_pur_notice1/2,
 *     t8_pur_in1/2 + view t8_v_pur_notice_detail.
 * - Smart Warehouse: whs_user_role, whs_slots, whs_slot_allocation,
 *   whs_allocation_receipt (mapping allocation <-> notice2),
 *   whs_slot_movement, whs_activity, whs_keeper_material_assignment.
 * - Có thể ghi đè bằng biến môi trường DB_TABLE_PREFIX nếu cần (ví dụ môi
 *   trường sandbox riêng biệt đòi tiền tố whs3_).
 */

'use strict';

const prefix = process.env.DB_TABLE_PREFIX ?? '';

const TABLES = {
  // ---- T8 mock (mock Germton T8 ERP) ----
  emps: `${prefix}bas_emp`,
  userPass: `${prefix}sys_userpass`,
  goods: `${prefix}bas_goods`,
  stBits: `${prefix}bas_st_bit`,
  operLog: `${prefix}sys_oper_log`,
  order1: `${prefix}pur_order1`,
  order2: `${prefix}pur_order2`,
  notice1: `${prefix}pur_notice1`,
  notice2: `${prefix}pur_notice2`,
  noticeDetailView: `${prefix}v_pur_notice_detail`, // view (read-only)
  in1: `${prefix}pur_in1`,
  in2: `${prefix}pur_in2`,
  out1: `${prefix}scm_out1`,
  out2: `${prefix}scm_out2`,
  outboundLine: `${prefix}whs_outbound_line`,
  outboundPick: `${prefix}whs_outbound_pick`,
  // ---- Smart Warehouse ----
  pushSubscription: `${prefix}whs_push_subscription`,
  userRole: `${prefix}whs_user_role`,
  slots: `${prefix}whs_slots`,
  allocation: `${prefix}whs_slot_allocation`,
  receipt: `${prefix}whs_allocation_receipt`,
  movement: `${prefix}whs_slot_movement`,
  activity: `${prefix}whs_activity`,
  keeperMaterialAssignment: `${prefix}whs_keeper_material_assignment`,
  reconcileIssue: `${prefix}whs_reconcile_issue`,
};

// Tạo điều kiện SQL chọn tài khoản nhận thông báo xuất kho.
function outboundRecipientPredicate(employeeSql, roleSql) {
  return `(
    ${roleSql ? `${roleSql} = 'MANAGER' OR` : ''}
    s.keeper_emp_no = ${employeeSql}
    OR EXISTS (
      SELECT 1 FROM ${TABLES.keeperMaterialAssignment} ma
      JOIN ${TABLES.goods} g ON g.goods_type = ma.goods_type AND g.goods_no = l.goods_no
      WHERE ma.keeper_emp_no = ${employeeSql}
        AND ma.ended_at IS NULL
    )
  )`;
}

module.exports = { TABLES, outboundRecipientPredicate };
