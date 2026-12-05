'use strict';

// Khóa bản ghi yêu cầu cho đến khi transaction kết thúc.
async function find(actorId, requestId, query) {
  const { rows } = await query(`
    SELECT signature, created_slots AS [createdSlots] FROM dbo.whs_slot_create_request WITH (UPDLOCK, HOLDLOCK)
    WHERE actor_id = ? AND request_id = ?
  `, [actorId, requestId]);
  return rows[0];
}

// Lưu danh sách mã dự kiến để phát hiện requestId dùng lại sai dữ liệu.
async function insert(actorId, requestId, signature, query) {
  await query(`
    INSERT INTO dbo.whs_slot_create_request (actor_id, request_id, signature, created_slots) VALUES (?, ?, ?, N'[]')
  `, [actorId, requestId, signature]);
}

// Lưu các ô đã tạo trong cùng transaction với dữ liệu kệ.
async function save(actorId, requestId, slots, query) {
  await query(`
    UPDATE dbo.whs_slot_create_request SET created_slots = ? WHERE actor_id = ? AND request_id = ?
  `, [JSON.stringify(slots), actorId, requestId]);
}

module.exports = { find, insert, save };
