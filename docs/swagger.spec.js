/**
 * DINH NGHIA SWAGGER (OpenAPI 3.0) cho /api/warehouse/*.
 * Mount tai /api-docs (swagger-ui-express) de team test API truc tiep.
 * Khop contract shared/api.interface.ts — day la quy trinh bat buoc cua team.
 *
 * AUTH THUC (2026-10-20): moi endpoint can header x-auth-token (nhan tu
 * POST /auth/login) tru login. Nhom Accounts (tru change-password) + reset
 * chi MANAGER. actorId trong body DA BO — server lay danh tinh tu token.
 * Token la JWT (HS256, thu vien jsonwebtoken) han 1 NAM (365d) — FE luu
 * vao localStorage va gan header x-auth-token. Logout = revoked token.
 */

'use strict';

const ERROR_SCHEMA = {
  type: 'object',
  properties: {
    error: {
      type: 'object',
      properties: {
        code: { type: 'string', example: 'not_found' },
        message: { type: 'string' },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  },
};

const OK_SCHEMA = {
  type: 'object',
  properties: { ok: { type: 'boolean', example: true } },
};

const ACCOUNT_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string', example: 'EMP001' },
    name: { type: 'string', example: 'Nguyễn Văn An' },
    employeeCode: { type: 'string', example: 'EMP001' },
    email: { type: 'string', example: 'an.nguyen@germton.com' },
    role: { type: 'string', enum: ['KEEPER', 'MANAGER', 'IT'] },
    locked: { type: 'boolean' },
  },
};

const SLOT_SCHEMA = {
  type: 'object',
  properties: {
    code: { type: 'string', example: 'GIF3-A1-01-01' },
    warehouse: { type: 'string', example: 'GIF3' },
    row: { type: 'string', example: 'A1' },
    floor: { type: 'string', example: '01' },
    position: { type: 'string', example: '01' },
    keeperId: { type: 'string', nullable: true },
    locked: { type: 'boolean' },
    full: { type: 'boolean' },
    active: { type: 'boolean' },
  },
};

const IQC_HISTORY_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      decision: { type: 'string', enum: ['PASS', 'FAIL_PENDING', 'EXEMPT', 'FAIL_ACCEPT', 'FAIL_RETURN', 'RETURN'] },
      time: { type: 'string', format: 'date-time' },
    },
  },
};

const LOT_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string', example: 'L1' },
    poNumber: { type: 'string', example: 'PO-25001' },
    poLine: { type: 'string', example: '10', description: 'pur_order2.id dùng làm poId khi gán kệ.' },
    itemCode: { type: 'string', example: 'ITEM-SPCC' },
    material: { type: 'string', example: 'Thép tấm SPCC' },
    lotCode: {
      type: 'string',
      example: 'LOT-25001',
      description:
        'null / rong = chua match pur_notice2 (PO_ASSIGNED); co sau khi match notice (lot_no = sheet_lot)',
    },
    supplier: { type: 'string' },
    qty: { type: 'number' },
    unit: { type: 'string', example: 'KG' },
    receivedAt: { type: 'string', format: 'date-time' },
    shelfCode: { type: 'string', nullable: true },
    assignedBy: { type: 'string', nullable: true },
    assignedAt: { type: 'string', format: 'date-time', nullable: true },
    status: {
      type: 'string',
      enum: ['PO_RECEIVED', 'WAITING_IQC', 'WAITING_STOCK', 'IN_STOCK', 'RETURNED'],
    },
    iqcDecision: {
      type: 'string',
      nullable: true,
      enum: ['PASS', 'FAIL_PENDING', 'EXEMPT', 'FAIL_ACCEPT', 'FAIL_RETURN', 'RETURN', null],
    },
    hasWarning: { type: 'boolean', nullable: true },
    qtyInStock: { type: 'number', nullable: true },
    remainingStockQty: { type: 'number', description: 'Current shelf stock after confirmed picks' },
    reservedStockQty: { type: 'number', description: 'Stock reserved by unconfirmed outbound picks' },
    qtyReturn: { type: 'number', nullable: true },
    iqcUpdatedAt: { type: 'string', format: 'date-time', nullable: true },
    statusRecordedAt: { type: 'string', format: 'date-time', nullable: true },
    waitingStockSince: { type: 'string', format: 'date-time', nullable: true },
    iqcHistory: IQC_HISTORY_SCHEMA,
    source: { type: 'string', example: 'mock' },
  },
};

const PO_SCHEMA = {
  type: 'object',
  properties: {
    id: {
      type: 'string',
      example: '18',
      description: 'ID hiển thị của dòng PO hoặc dòng tạm nhập.',
    },
    poNumber: { type: 'string', example: 'PO-25011' },
    poLine: { type: 'string', example: '10' },
    itemCode: { type: 'string' },
    material: { type: 'string' },
    supplier: { type: 'string' },
    qty: { type: 'number' },
    unit: { type: 'string' },
    unitPrice: { type: 'number' },
    confirmed: { type: 'boolean', nullable: true },
    eta: { type: 'string', format: 'date-time' },
    arrived: { type: 'boolean' },
    grnRef: { type: 'string', nullable: true },
    lotNo: { type: 'string', nullable: true },
    assignedQty: {
      type: 'number',
      nullable: true,
      description:
        'Tổng số lượng đã phân bổ theo dòng PO.',
    },
    close_sw: { type: 'string', nullable: true },
    rem: { type: 'string', nullable: true },
    sheet_no: { type: 'string', nullable: true },
    adj_result: { type: 'string', nullable: true },
    po_no: { type: 'string', nullable: true },
    mat_no: { type: 'string', nullable: true },
    mat_name: { type: 'string', nullable: true },
    mat_type: { type: 'string', nullable: true },
    mat_type_desc: { type: 'string', nullable: true },
    sheetQty: { type: 'number', nullable: true },
    po_qty: { type: 'number', nullable: true },
    temp_rcv_qty: { type: 'number', nullable: true },
    temp_foc_qty: { type: 'number', nullable: true },
    fail_qty: { type: 'number', nullable: true },
    fail_foc_qty: { type: 'number', nullable: true },
    total_fail_qty: { type: 'number', nullable: true },
    r_fail_qty: { type: 'number', nullable: true },
    r_fail_foc_qty: { type: 'number', nullable: true },
    r_total_fail_qty: { type: 'number', nullable: true },
    po_id: { type: 'integer', nullable: true },
    gap_pmc_day: { type: 'integer', nullable: true },
    late_date: { type: 'integer', nullable: true },
    po_date: { type: 'string', format: 'date-time', nullable: true },
    pmc_date: { type: 'string', format: 'date-time', nullable: true },
    temp_rcv_date: { type: 'string', format: 'date-time', nullable: true },
    su_reply_date: { type: 'string', format: 'date-time', nullable: true },
    status_po: {
      type: 'string',
      enum: ['IN_STOCK', 'SEND_STOCK', 'WAITING_STOCK', 'WAITING_IQC', 'OVERDUE', 'DUE_SOON', 'DUE_TODAY', 'NOT_YET_DUE'],
    },
    source: { type: 'string', example: 'mock' },
  },
};

const ACTIVITY_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    time: { type: 'string', format: 'date-time' },
    userId: { type: 'string' },
    actionKey: { type: 'string', example: 'actAssign' },
    poNumber: { type: 'string', nullable: true },
    slotCode: { type: 'string', nullable: true },
    qty: { type: 'number', nullable: true },
    unit: { type: 'string', nullable: true },
    detail: {
      type: 'string', nullable: true,
      description: 'Log mới chứa mô tả SQL và thông tin đối chiếu dạng văn bản. FE hiển thị như text; log lịch sử có thể là JSON hoặc văn bản cũ. Giá trị mật khẩu được che.',
    },
  },
};

/** POST /auth/login — response { token, account }. */
const LOGIN_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    token: {
      type: 'string',
      description: 'JWT (HS256, han 365 ngay) — FE luu vao localStorage, gan vao header x-auth-token cho moi request sau',
    },
    account: { $ref: '#/components/schemas/Account' },
  },
};

/** GET /auth/me — response { account }. */
const ME_RESPONSE_SCHEMA = {
  type: 'object',
  properties: { account: { $ref: '#/components/schemas/Account' } },
};

/** GET /pos — response phan trang PO mo + bucket counts. */
// Query phan trang dung chung cho GET /accounts, /slots, /lots.
// Khong truyen -> mang full (backward compat); truen bat ky -> IPaged.
const PAGE_PARAMS = [
  {
    name: 'page',
    in: 'query',
    schema: { type: 'integer', default: 1, minimum: 1 },
  },
  {
    name: 'pageSize',
    in: 'query',
    schema: { type: 'integer', default: 100, minimum: 1, maximum: 200 },
  },
];

// Response khi truyen page/pageSize: { items, total, page, pageSize }.
const PAGED_SCHEMA = (itemRef) => ({
  type: 'object',
  properties: {
    items: { type: 'array', items: { $ref: itemRef } },
    total: { type: 'integer', example: 42 },
    page: { type: 'integer', example: 1 },
    pageSize: { type: 'integer', example: 100 },
  },
});

const PO_LINE_PAGE_SCHEMA = {
  type: 'object',
  properties: {
    items: { type: 'array', items: { $ref: '#/components/schemas/Po' } },
    total: { type: 'integer', example: 42 },
    page: { type: 'integer', example: 1 },
    pageSize: { type: 'integer', example: 15 },
    poTotal: { type: 'integer', description: 'Số mã PO duy nhất theo bộ lọc hiện tại, không phân trang.' },
    bucketCounts: {
      type: 'object',
      description:
        'Số mã PO duy nhất theo nhóm ngày dự kiến. Chỉ trả khi counts khác 0.',
      properties: {
        overdue: { type: 'integer', description: 'PO quá dự kiến, đếm một lần trên cả ba nhóm.' },
        od1: { type: 'integer' },
        od2: { type: 'integer' },
        od3p: { type: 'integer' },
        next3: { type: 'integer' },
        next7: { type: 'integer' },
      },
    },
  },
};

/** GET /slots?keyword= — response danh sach ma ke. */
const SLOT_SEARCH_SCHEMA = {
  type: 'object',
  properties: {
    codes: {
      type: 'array',
      items: { type: 'string' },
      example: ['GIF3-A1-01-01', 'GIF3-A1-02-03'],
    },
  },
};

/** GET /activity — response phan trang nhat ky. */
const ACTIVITY_PAGE_SCHEMA = {
  type: 'object',
  properties: {
    items: { type: 'array', items: { $ref: '#/components/schemas/Activity' } },
    total: { type: 'integer', example: 120 },
    page: { type: 'integer', example: 1 },
    pageSize: { type: 'integer', example: 20 },
  },
};

/** IMaterialItem — dong GET /materials (goods + assignment active). */
const MATERIAL_SCHEMA = {
  type: 'object',
  properties: {
    goodsType: { type: 'string', example: 'M1' },
    goodsTypeDesc: { type: 'string', example: 'Vải' },
    keeperEmpNo: { type: 'string', nullable: true, example: 'TEST-KPR' },
    keeperName: { type: 'string', nullable: true, example: 'Thủ kho Test' },
    assignedAt: { type: 'string', format: 'date-time', nullable: true },
    slotRow: { type: 'string', nullable: true, example: 'A1' },
    isAssigned: { type: 'boolean' },
  },
};

/** IMaterialHistoryEntry — dong lich su phan cong. */
const MATERIAL_HISTORY_SCHEMA = {
  type: 'object',
  properties: {
    slotRow: { type: 'string', nullable: true, example: 'A1' },
    keeperEmpNo: { type: 'string', example: 'EMP001' },
    keeperName: { type: 'string', nullable: true, example: 'Nguyễn Văn An' },
    assignedByEmpNo: { type: 'string', example: 'TEST-MGR' },
    assignedByName: { type: 'string', nullable: true, example: 'Chủ quản Test' },
    assignedAt: { type: 'string', format: 'date-time' },
    endedAt: { type: 'string', format: 'date-time', nullable: true },
    note: { type: 'string', nullable: true },
  },
};

/** GET /materials — response phan trang (luon tra IPaged). */
const MATERIAL_LIST_SCHEMA = {
  type: 'object',
  properties: {
    items: { type: 'array', items: { $ref: '#/components/schemas/Material' } },
    total: { type: 'integer', example: 12 },
  },
};

const BOOTSTRAP_SCHEMA = {
  type: 'object',
  properties: {
    accounts: { type: 'array', items: { $ref: '#/components/schemas/Account' } },
    slots: { type: 'array', items: { $ref: '#/components/schemas/Slot' } },
    lots: { type: 'array', items: { $ref: '#/components/schemas/Lot' } },
    incomingPos: { type: 'array', items: { $ref: '#/components/schemas/Po' } },
    activity: { type: 'array', items: { $ref: '#/components/schemas/Activity' } },
  },
};

// Response loi dung chung cho tat ca endpoint.
const ERROR_RESPONSE = {
  description: 'Business error',
  content: {
    'application/json': { schema: { $ref: '#/components/schemas/Error' } },
  },
};

const JSON_BODY = (schemaRef) => ({
  required: true,
  content: { 'application/json': { schema: { $ref: schemaRef } } },
});

function buildSwaggerSpec() {
  return {
    openapi: '3.0.0',
    info: {
      title: 'Smart Warehouse v3 API',
      version: '1.0.0',
      description:
        'Warehouse receiving & IQC status API (Germton Group). ' +
        'AUTH THUC: moi endpoint can header x-auth-token (token nhan tu ' +
        'POST /api/warehouse/auth/login; TEST-MGR = MANAGER / TEST-KPR = ' +
        'KEEPER, mat khau 123456). Nhom Accounts (tru change-password) + ' +
        'reset chi MANAGER. Truong actorId trong body DA BO. ' +
        'Loi business tra ve { error: { code, message, timestamp } }.',
    },
    servers: [{ url: '/', description: 'Current server' }],
    // Bao mat toan cuc: moi endpoint ke ca dau requireAuth; login ghi
    // de security: [] (public).
    security: [{ AuthToken: [] }],
    tags: [
      { name: 'Auth', description: 'Dang nhap / dang xuat / thong tin phien (token x-auth-token)' },
      { name: 'Bootstrap', description: 'Lay du lieu / reset demo' },
      { name: 'Pos', description: 'Tim kiem PO mo (phan trang + bucket ETA)' },
      { name: 'Stock', description: 'Báo cáo tồn kho' },
      { name: 'Lots', description: 'Lo hang: gan ke, IQC, chuyen ke' },
      { name: 'Slots', description: 'Ke hang' },
      { name: 'Accounts', description: 'Tai khoan — chi MANAGER (tru change-password: tu doi mat khau)' },
      { name: 'Activity', description: 'Nhat ky hoat dong' },
      { name: 'Materials', description: 'Phân công thủ kho NPL — chỉ MANAGER' },
      {
        name: 'Reconcile',
        description:
          'Cảnh báo reconcile (EXCESS/SHORTAGE/AMBIGUOUS/T8_CHANGED) — ' +
          'issue OPEN kèm context số lượng + candidates structured',
      },
    ],
    paths: {
      '/api/warehouse/it/workers': {
        get: {
          tags: ['IT'],
          summary: 'Tín hiệu worker và thống kê job (IT)',
          responses: { 200: { description: 'Trạng thái Redis và từng queue' }, 403: ERROR_RESPONSE },
        },
      },
      '/api/warehouse/it/audit': {
        get: {
          tags: ['IT'],
          summary: 'Nhật ký tạo tài khoản và đặt lại mật khẩu (IT)',
          parameters: [
            { in: 'query', name: 'page', schema: { type: 'integer', minimum: 1 } },
            { in: 'query', name: 'pageSize', schema: { type: 'integer', minimum: 1, maximum: 200 } },
            { in: 'query', name: 'keyword', schema: { type: 'string', maxLength: 90 } },
          ],
          responses: { 200: { description: 'Nhật ký phân trang' }, 403: ERROR_RESPONSE },
        },
      },
      '/api/warehouse/push-devices/config': {
        get: {
          summary: 'Lấy khóa công khai VAPID cho thiết bị',
          responses: {
            200: { description: 'vapidPublicKey' },
            403: ERROR_RESPONSE,
            503: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/push-devices': {
        post: {
          summary: 'Đăng ký Web Push cho tài khoản đã xác thực',
          responses: { 200: { description: 'Đã đăng ký' }, 400: ERROR_RESPONSE, 403: ERROR_RESPONSE },
        },
        delete: {
          summary: 'Hủy Web Push theo endpoint của tài khoản đã xác thực',
          responses: { 200: { description: 'Đã hủy đăng ký' }, 400: ERROR_RESPONSE, 403: ERROR_RESPONSE },
        },
      },
      '/api/warehouse/outbound-notifications/revision': {
        get: {
          summary: 'Phiên bản dữ liệu thông báo xuất kho',
          responses: {
            200: {
              description: 'Tín hiệu cập nhật. Khi Redis không đọc được, available là false.',
              content: { 'application/json': { schema: {
                type: 'object',
                properties: {
                  available: { type: 'boolean' },
                  revision: { type: 'string', nullable: true },
                },
              } } },
            },
          },
        },
      },
      '/api/warehouse/outbound-notifications': {
        get: {
          summary: 'Thông báo xuất kho theo phân công NPL hoặc kệ',
          responses: { 200: { description: 'Chủ quản thấy mọi dòng đang xử lý. Thủ kho thấy dòng có NPL được phân công hoặc kệ do mình quản lý. Mỗi dòng và lượt lấy có canConfirm. requestedQty và unit giữ lượng và đơn vị xuất T8. stockRequestedQty và stockUnit là lượng đã quy đổi sang tồn kho bằng pur_unit_rate, làm tròn 3 chữ số thập phân khi khác đơn vị. picks[].plannedQty, pickedQty, availableQty dùng picks[].unit (đơn vị tồn kho). shortageQty dùng đơn vị xuất.' } },
        },
      },
      '/api/warehouse/outbound-notifications/{id}/confirm': {
        post: {
          summary: 'Xác nhận lấy đúng lượng đã đề xuất trên các kệ được phân quyền',
          parameters: [{
            in: 'path', name: 'id', required: true, schema: { type: 'integer' },
            description: 'ID dòng chi tiết scm_out2',
          }],
          responses: {
            200: { description: 'Trạng thái dòng xuất sau khi ghi xác nhận' },
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
            409: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Dang nhap bang ma nhan su + mat khau (public)',
          description:
            'Kiem tra emp_no + password tren whs_user_role. Sai thong tin, ' +
            'active = 0 hoac locked = 1 -> 401 invalid_credentials. ' +
            'Dung -> { token, account } — account dung shape GET /accounts item.',
          security: [],
          requestBody: JSON_BODY('#/components/schemas/LoginDto'),
          responses: {
            200: {
              description: 'Token phien + thong tin tai khoan',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/LoginResponse' },
                },
              },
            },
            401: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'Dang xuat — revoked JWT cho den khi het han',
          responses: {
            200: {
              description: 'Thanh cong',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/Ok' } },
              },
            },
            401: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Thong tin tai khoan dang dang nhap',
          responses: {
            200: {
              description: '{ account } — refetch moi nhat theo token',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/MeResponse' },
                },
              },
            },
            401: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/lots': {
        get: {
          tags: ['Lots'],
          summary: 'Danh sach lo (tach bootstrap, ho tro phan trang)',
          description:
            'Khong truen page/pageSize -> ILotV2[] full (ORDER BY ' +
            'allocated_at DESC, id DESC). Truen -> { items, total, page, pageSize }.',
          parameters: PAGE_PARAMS,
          responses: {
            200: {
              description: 'ILotV2[] hoac IPaged<ILotV2>',
              content: {
                'application/json': {
                  schema: {
                    oneOf: [
                      {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Lot' },
                      },
                      PAGED_SCHEMA('#/components/schemas/Lot'),
                    ],
                  },
                },
              },
            },
          },
        },
      },
      '/api/warehouse/reconcile-issues': {
        get: {
          tags: ['Reconcile'],
          summary: 'Danh sách issue OPEN có structured context cho UI',
          description:
            'Trả IReconcileIssueDto[]: mỗi issue_type kèm assignedQty/t8Qty/' +
            'receivedQty/differenceQty, candidates[] (AMBIGUOUS — đủ ' +
            'noticeDetailId/sheetNo/qty/lotNo) và change (T8_CHANGED — ' +
            'PO_LINE_MISSING | NOTICE_MISSING | LOT_CHANGED | LOT_REMOVED). ' +
            'FE không cần parse note. Query `limit` (1-500, mặc định 200).',
          parameters: [
            {
              name: 'limit',
              in: 'query',
              required: false,
              schema: { type: 'integer', minimum: 1, maximum: 500, default: 200 },
              description: 'Số issue tối đa mỗi lượt',
            },
          ],
          responses: {
            200: {
              description: 'IReconcileIssueDto[]',
              content: {
                'application/json': {
                  schema: { type: 'array', items: { type: 'object' } },
                },
              },
            },
          },
        },
      },
      '/api/warehouse/count/listPos': {
        get: {
          tags: ['Pos'],
          summary: 'Đếm số đơn PO theo trạng thái',
          description:
            'Đếm số mã PO duy nhất trong từng nhóm trạng thái. Một PO có thể nằm trong nhiều nhóm. ' +
            'Ngày dự kiến nằm trong khoảng lớn hơn -30 và nhỏ hơn 30 ngày so với hôm nay.',
          responses: {
            200: {
              description: 'Mảng chứa một bản ghi tổng hợp.',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        IN_STOCK: { type: 'integer', minimum: 0, description: 'Đã nhập kho chính thức' },
                        SEND_STOCK: { type: 'integer', minimum: 0, description: 'Đã gửi yêu cầu nhập kho' },
                        WAITING_STOCK: { type: 'integer', minimum: 0, description: 'Đã kiểm IQC' },
                        WAITING_IQC: { type: 'integer', minimum: 0, description: 'Chờ kiểm IQC' },
                        NOT_ARRIVED: { type: 'integer', minimum: 0, description: 'Hàng chưa về nhà máy' },
                        OVERDUE: { type: 'integer', minimum: 0, description: 'Lô hàng trễ hẹn' },
                        DUE_SOON: { type: 'integer', minimum: 0, description: 'Dự kiến sắp về' },
                        DUE_TODAY: { type: 'integer', minimum: 0, description: 'Dự kiến về hôm nay' },
                        NOT_YET_DUE: { type: 'integer', minimum: 0, description: 'Chưa đến ngày giao' },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Phiên đăng nhập không hợp lệ hoặc thiếu token.' },
            429: { description: 'Vượt giới hạn đọc SQL.' },
            503: { description: 'Hàng đợi SQL đang bận.' },
          },
        },
      },
      '/api/warehouse/DashboardCountStatusPOAndStock': {
        get: {
          tags: ['Stock'],
          summary: 'Tổng quan kệ, PO và tồn kho',
          description: 'Trả các chỉ số tổng quan từ kho và PO. Các kết quả truy vấn được trả dưới dạng mảng chứa một dòng tổng hợp.',
          responses: {
            200: {
              description: 'Các chỉ số tổng quan.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: [
                      'emptySlotCount', 'totalEarlyPoReceipt', 'totalReceiptNext7Days',
                      'stockUsd', 'stockOverOneMonth', 'totalFailNotService',
                    ],
                    properties: {
                      emptySlotCount: {
                        type: 'array',
                        description: 'Số kệ đang hoạt động và không còn lượt gán mở.',
                        items: {
                          type: 'object',
                          required: ['empty_slot_count'],
                          properties: {
                            empty_slot_count: { type: 'integer', minimum: 0, example: 125 },
                          },
                        },
                      },
                      totalEarlyPoReceipt: {
                        type: 'array',
                        description: 'Số dòng tạm nhập sớm ít nhất 7 ngày so với ngày giao dự kiến, trong tháng hiện tại và hai tháng trước.',
                        items: {
                          type: 'object',
                          required: ['totalEarlyPoReceipt'],
                          properties: {
                            totalEarlyPoReceipt: { type: 'integer', minimum: 0, example: 18 },
                          },
                        },
                      },
                      totalReceiptNext7Days: {
                        type: 'array',
                        description: 'Số dòng đã có phiếu tạm nhập trong tháng hiện tại và hai tháng trước, với ngày giao dự kiến từ hôm nay đến 6 ngày sau.',
                        items: {
                          type: 'object',
                          required: ['totalReceiptNext7Days'],
                          properties: {
                            totalReceiptNext7Days: { type: 'integer', minimum: 0, example: 24 },
                          },
                        },
                      },
                      stockUsd: {
                        type: 'array',
                        description: 'Giá trị tồn kho USD tại kho 101 cho NPL M1–M6 có tồn dương và nhập từ đầu năm của ba năm trước.',
                        items: {
                          type: 'object',
                          required: ['stock_usd'],
                          properties: {
                            stock_usd: { type: 'number', nullable: true, example: 555000.25 },
                          },
                        },
                      },
                      stockOverOneMonth: {
                        type: 'array',
                        description: 'Phần giá trị tồn kho USD của các dòng nhập hơn 30 ngày trước.',
                        items: {
                          type: 'object',
                          required: ['stockOverOneMonth'],
                          properties: {
                            stockOverOneMonth: { type: 'number', nullable: true, example: 147500.5 },
                          },
                        },
                      },
                      totalFailNotService: {
                        type: 'integer',
                        enum: [0],
                        description: 'Hiện trả cố định 0, chưa có truy vấn thống kê.',
                      },
                    },
                  },
                  example: {
                    "emptySlotCount": [
                      {
                        "empty_slot_count": 125
                      }
                    ],
                    "totalEarlyPoReceipt": [
                      {
                        "totalEarlyPoReceipt": 18
                      }
                    ],
                    "totalReceiptNext7Days": [
                      {
                        "totalReceiptNext7Days": 24
                      }
                    ],
                    "stockUsd": [
                      {
                        "stock_usd": 555000.25
                      }
                    ],
                    "stockOverOneMonth": [
                      {
                        "stockOverOneMonth": 147500.5
                      }
                    ],
                    "totalFailNotService": 0
                  },
                },
              },
            },
            401: { description: 'Thiếu token hoặc phiên đăng nhập không hợp lệ.' },
            429: { description: 'Vượt giới hạn đọc SQL.' },
            503: { description: 'Hàng đợi SQL đang bận.' },
            504: { description: 'Truy vấn SQL quá thời gian chờ.' },
          },
        },
      },
      '/api/warehouse/DetailInStock': {
        get: {
          tags: ['Stock'],
          summary: 'Chi tiết tồn kho theo lô',
          description: 'Các lô NPL M1–M6 còn tồn tại kho 101, nhập từ đầu năm của ba năm trước. Sắp theo số ngày tồn giảm dần. Truyền matGroup để chỉ lấy một nhóm NPL (dùng cho thao tác bấm vào vòng tròn trên dashboard tồn kho).',
          parameters: [
            { name: 'keyword', in: 'query', schema: { type: 'string' }, description: 'Tìm theo một phần mã lô, mô tả loại NPL hoặc mã NPL.' },
            { name: 'matGroup', in: 'query', schema: { type: 'string', enum: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'], example: 'M3' }, description: 'Chỉ lấy các lô thuộc nhóm NPL này (2 ký tự đầu của mã NPL). Bỏ trống để lấy cả M1–M6.' },
            { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
            { name: 'pageSize', in: 'query', description: 'Tối đa 500 dòng mỗi trang.', schema: { type: 'integer', minimum: 1, default: 20 } },
          ],
          responses: {
            200: {
              description: 'Trang dữ liệu và thông tin phân trang.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['data', 'pagination'],
                    properties: {
                      data: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            'Mat Lot.': { type: 'string', nullable: true },
                            'Mat Type': { type: 'string', nullable: true },
                            'Mat No.': { type: 'string' },
                            'Mat Name': { type: 'string', nullable: true },
                            'PO WH Date': { type: 'string', format: 'date-time' },
                            'Stock Days': { type: 'integer' },
                            'Stock Qty': { type: 'number' },
                          },
                        },
                      },
                      pagination: {
                        type: 'object',
                        properties: {
                          page: { type: 'integer' },
                          pageSize: { type: 'integer' },
                          totalItems: { type: 'integer' },
                          totalDistinct: { type: 'integer', nullable: true },
                          totalPages: { type: 'integer' },
                          hasNextPage: { type: 'boolean' },
                          hasPreviousPage: { type: 'boolean' },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Tham số không hợp lệ: `invalid_pagination` (page/pageSize) hoặc `invalid_mat_group` (matGroup ngoài M1–M6).' },
            401: { description: 'Thiếu token hoặc phiên đăng nhập không hợp lệ.' },
            429: { description: 'Vượt giới hạn đọc SQL.' },
            503: { description: 'Hàng đợi SQL đang bận.' },
            504: { description: 'Truy vấn SQL quá thời gian chờ.' },
          },
        },
      },
      '/api/warehouse/DashboardStatusInStock': {
        get: {
          tags: ['Stock'],
          summary: 'Tổng quan giá trị tồn kho theo năm và tháng',
          description: 'Giá trị tồn kho hiện tại (USD) tại kho 101, nhóm theo ngày nhập kho của NPL M1–M6. Phạm vi từ ngày 1/1 của ba năm trước. Chỉ trả nhóm, năm và tháng có dữ liệu.',
          responses: {
            200: {
              description: 'Danh sách nhóm NPL. Trả mảng rỗng khi không có dữ liệu.',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['mat_group', 'years'],
                      properties: {
                        mat_group: { type: 'string', enum: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'] },
                        years: {
                          type: 'array',
                          description: 'Các năm theo thứ tự giảm dần.',
                          items: {
                            type: 'object',
                            required: ['wh_year', 'stock_usd', 'months'],
                            properties: {
                              wh_year: { type: 'integer', example: 2025 },
                              stock_usd: { type: 'number', nullable: true, example: 325.117436 },
                              months: {
                                type: 'array',
                                description: 'Các tháng có dữ liệu theo thứ tự tăng dần.',
                                items: {
                                  type: 'object',
                                  required: ['wh_month', 'thang', 'stock_usd'],
                                  properties: {
                                    wh_month: { type: 'integer', minimum: 1, maximum: 12 },
                                    thang: { type: 'string', example: 'Tháng 10' },
                                    stock_usd: { type: 'number', nullable: true, example: 296.253321 },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                  example: [{
                    mat_group: 'M1',
                    years: [{
                      wh_year: 2025,
                      stock_usd: 325.117436,
                      months: [
                        { wh_month: 10, thang: 'Tháng 10', stock_usd: 296.253321 },
                        { wh_month: 12, thang: 'Tháng 12', stock_usd: 28.864115 },
                      ],
                    }],
                  }],
                },
              },
            },
            401: { description: 'Thiếu token hoặc phiên đăng nhập không hợp lệ.' },
            429: { description: 'Vượt giới hạn đọc SQL.' },
            503: { description: 'Hàng đợi SQL đang bận.' },
            504: { description: 'Truy vấn SQL quá thời gian chờ.' },
          },
        },
      },
      '/api/warehouse/DashboardPoReceipt': {
        get: {
          tags: ['Pos'],
          summary: "Tổng hợp tạm nhập PO theo tháng",
          description: "Tháng hiện tại và hai tháng trước, theo ngày phiếu tạm nhập. Chỉ gồm NPL M1–M6 có kế hoạch còn mở. Tháng không có dữ liệu sẽ không xuất hiện.",
          responses: {
            200: {
              description: 'Mảng dữ liệu. Trả mảng rỗng khi không có bản ghi khớp.',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        rcv_year: {"type":"integer","example":2026},
                        rcv_month: {"type":"integer","minimum":1,"maximum":12,"example":11},
                        total_po_qty: {"type":"number","description":"Tổng số lượng đặt cộng trên các dòng sau khi ghép tạm nhập. Một dòng PO có thể được cộng nhiều lần nếu có nhiều dòng tạm nhập."},
                        total_temp_rcv_qty: {"type":"number","description":"Tổng số lượng tạm nhập."},
                        total_temp_foc_qty: {"type":"number","description":"Tổng số lượng tạm nhập FOC."},
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Thiếu token hoặc phiên đăng nhập không hợp lệ.' },
            429: { description: 'Vượt giới hạn đọc SQL.' },
            503: { description: 'Hàng đợi SQL đang bận.' },
          },
        },
      },
      '/api/warehouse/DashboardDetailPoReceipt': {
        get: {
          tags: ['Pos'],
          summary: "Chi tiết tạm nhập theo dòng PO",
          description: "Trả các dòng khớp theo ngày phiếu tạm nhập. Mặc định lấy 5 tháng gần nhất; khi truyền đồng thời year và month thì chỉ trả các dòng của đúng tháng đó (dùng cho thao tác click một cột tháng trên biểu đồ). Chỉ gồm NPL M1–M6 có kế hoạch còn mở. Kết quả sắp theo ngày tạm nhập và ID dòng tạm nhập.",
          parameters: [
            { name: 'keyword', in: 'query', schema: { type: 'string' }, description: 'Tìm theo một phần Style, mã NPL hoặc tên NPL. Bỏ trống để lấy toàn bộ kết quả phù hợp.' },
            { name: 'year', in: 'query', schema: { type: 'integer', minimum: 1753, maximum: 9999, example: 2026 }, description: 'Năm cần lọc, phải gửi kèm month. Bỏ trống cả hai để giữ cửa sổ 5 tháng gần nhất.' },
            { name: 'month', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 12, example: 11 }, description: 'Tháng cần lọc (1–12), phải gửi kèm year.' },
            { name: 'count', in: 'query', schema: { type: 'boolean', default: true }, description: 'Đặt false để bỏ câu đếm: trả trang dữ liệu ngay, `pagination.totalItems`/`totalPages` bằng null, `hasNextPage` suy theo số dòng của trang.' },
            { name: 'countOnly', in: 'query', schema: { type: 'boolean', default: false }, description: 'Đặt true để chỉ đếm, không lấy dòng (`data` rỗng) — dùng cho request đếm nền sau khi đã hiện trang.' },
            { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
            { name: 'pageSize', in: 'query', description: 'Tối đa 500 dòng mỗi trang.', schema: { type: 'integer', minimum: 1, default: 20 } },
          ],
          responses: {
            200: {
              description: 'Trang dữ liệu và tổng số dòng khớp trước khi phân trang.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['data', 'pagination'],
                    properties: {
                      data: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            Style: { type: 'string', nullable: true },
                            'Mat Type': { type: 'string', nullable: true },
                            sheet_id: { type: 'integer', description: 'Số dòng trên PO.' },
                            'Mat No.': { type: 'string' },
                            'Mat Name': { type: 'string', nullable: true },
                            'PMC Req Date': { type: 'string', format: 'date-time', nullable: true },
                            'Supply Date': { type: 'string', format: 'date-time', nullable: true },
                            'Temp Rcv Date': { type: 'string', format: 'date-time' },
                            'PO Soon Receive': { type: 'string', description: 'Mã PO nếu tạm nhập sớm từ 7 ngày, còn lại là chuỗi rỗng.' },
                            'GAP Days (with PMC Date)': { type: 'integer', nullable: true },
                          },
                        },
                      },
                      pagination: {
                        type: 'object',
                        properties: {
                          page: { type: 'integer' },
                          pageSize: { type: 'integer' },
                          totalItems: { type: 'integer' },
                          totalDistinct: { type: 'integer', nullable: true },
                          totalPages: { type: 'integer' },
                          hasNextPage: { type: 'boolean' },
                          hasPreviousPage: { type: 'boolean' },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Tham số không hợp lệ: `invalid_pagination` (page/pageSize), `invalid_period` (year/month thiếu cặp hoặc ngoài khoảng) hoặc `invalid_flag` (count/countOnly).' },
            401: { description: 'Thiếu token hoặc phiên đăng nhập không hợp lệ.' },
            429: { description: 'Vượt giới hạn đọc SQL.' },
            503: { description: 'Hàng đợi SQL đang bận.' },
          },
        },
      },
      '/api/warehouse/pos': {
        get: {
          tags: ['Pos'],
          summary: 'Tìm kiếm và phân trang danh sách PO',
          description: 'Danh sách dùng điều kiện cố định của backend. Từ khóa tìm theo tiền tố mã PO, mã NPL, mã lô hoặc theo nội dung tên NPL và nhà cung cấp.',
          parameters: [
            { name: 'keyword', in: 'query', schema: { type: 'string' } },
            {
              name: 'filter',
              in: 'query',
              description: 'Lọc theo trạng thái cùng với từ khóa. NOT_ARRIVED gồm mọi lô chưa có phiếu tạm nhập. DUE_SOO là tên tương thích của DUE_SOON. Bỏ trống để xem mọi trạng thái.',
              schema: { type: 'string', enum: ['IN_STOCK', 'SEND_STOCK', 'WAITING_STOCK', 'WAITING_IQC', 'NOT_ARRIVED', 'OVERDUE', 'DUE_SOON', 'DUE_TODAY', 'NOT_YET_DUE', 'DUE_SOO'] },
            },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1, minimum: 1 } },
            { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 15, minimum: 5, maximum: 100 } },
            {
              name: 'counts',
              in: 'query',
              schema: { type: 'string', enum: ['0', '1'], default: '1' },
              description: 'Gửi 0 để bỏ thống kê theo ngày dự kiến. Tổng số dòng và số PO vẫn được trả về.',
            },
          ],
          responses: {
            200: {
              description: 'Trang danh sách PO.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/PoLinePage' },
                },
              },
            },
            401: { description: 'Thiếu token hoặc phiên đăng nhập không hợp lệ.' },
            429: { description: 'Vượt giới hạn đọc SQL.' },
            503: { description: 'Hàng đợi SQL đang bận.' },
          },
        },
      },
      '/api/warehouse/pos/supllierLate': {
        get: {
          tags: ['Pos'],
          summary: 'Lấy tối đa 10 PO giao trễ và chưa nhận đủ',
          description: 'Gộp theo mã PO và sắp theo số ngày trễ giảm dần. Truy vấn xét các dòng PO kho 101, trong phạm vi ngày dự kiến của báo cáo.',
          responses: {
            200: {
              description: 'Mảng PO giao trễ. Trả mảng rỗng khi không có PO khớp.',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    maxItems: 10,
                    items: {
                      type: 'object',
                      required: ['po_no', 'supplier_name', 'late_days', 'materials'],
                      properties: {
                        po_no: { type: 'string', example: 'POGI261014001' },
                        supplier_name: { type: 'string', nullable: true },
                        late_days: { type: 'integer', minimum: 1, example: 7 },
                        materials: { type: 'string', nullable: true, description: 'Tên vật tư nối bằng dấu · theo thứ tự mã NPL.' },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Thiếu token hoặc phiên đăng nhập không hợp lệ.' },
            429: { description: 'Vượt giới hạn đọc SQL.' },
            503: { description: 'Hàng đợi SQL đang bận.' },
          },
        },
      },
      '/api/warehouse/lots/slots': {
        get: {
          tags: ['Lots'],
          summary: 'Danh sách ô kệ theo phân công loại NPL',
          description:
            'Chủ quản tra theo dãy đã đăng ký của loại NPL trên mọi phân công còn hiệu lực. Thủ kho chỉ tra theo phân công của mình. API trả các ô đang hoạt động, không bị khóa và có quyền truy cập tại GIF3. Nếu không có kết quả phù hợp, API trả mảng rỗng.',
          parameters: [{
            name: 'goodsType',
            in: 'query',
            description: 'Mã loại NPL. Bỏ trống để lấy theo mọi loại NPL được phân công.',
            schema: { type: 'string', example: 'M1' },
          }],
          responses: {
            200: {
              description: 'Danh sách ô kệ theo loại NPL',
              content: { 'application/json': { schema: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    code: { type: 'string', example: 'GIF3-A1-01-02' },
                    warehouse: { type: 'string', example: 'GIF3' },
                    row: { type: 'string', example: 'A1' },
                    floor: { type: 'string', example: '01' },
                    position: { type: 'string', example: '02' },
                    keeperId: { type: 'string', nullable: true },
                    full: { type: 'boolean' },
                    goodsType: { type: 'string', example: 'M1' },
                  },
                },
              } } },
            },
            400: ERROR_RESPONSE,
            401: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/assign': {
        post: {
          tags: ['Lots'],
          summary:
            'THU KHO gan PO len ke — INSERT allocation tu pur_order2 ngay (PO_ASSIGNED / WAITING_IQC), tu dong match pur_notice2 neu co (TEMP_IN)',
          description:
            'KHONG cho pur_notice2: ban ghi whs_slot_allocation duoc INSERT ngay tu PO (po_id = t8_pur_order2.id, goods_no tu PO, lot_no NULL, notice_confirmed = 0, warehouse_status = PO_ASSIGNED, status = WAITING_IQC). ' +
            'Sau INSERT he thong tu match notice theo pur_id = po_id + cung goods_no: match -> notice_detail_id, lot_no = sheet_lot, notice_confirmed = 1, warehouse_status = TEMP_IN (status van WAITING_IQC cho den IQC). ' +
            'Neu ke da co allocation active cung (po_id, slot_code) thi CONG DON allocated_qty (merge), khong insert duplicate.',
          requestBody: JSON_BODY('#/components/schemas/AssignDto'),
          responses: {
            201: {
              description: 'Lot moi vua tao',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/Lot' } },
              },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/lots/{id}/iqc': {
        post: {
          tags: ['Lots'],
          summary:
            'T8 SIMULATOR ONLY — nhan ket qua IQC cho lo hang (gia lap T8 day ket qua)',
          description:
            'Trên SQL Server, endpoint trả 403 iqc_manual_disabled. IQC được cập nhật bởi IQC Auto Sync Worker. ' +
            'Neu allocation chua match notice (PO_ASSIGNED): he thong tu tao t8_pur_notice1 + t8_pur_notice2 (T8 simulator) roi confirm allocation (TEMP_IN) truoc khi ap IQC. ' +
            'State machine (SIMULATOR — KHONG phai business production): PASS/EXEMPT -> IN_STOCK + warehouse IN; FAIL_PENDING -> giu WAITING_IQC + has_warning; RETURN -> RETURNED + warehouse RETURN. Production: IQC Auto Sync Worker (adj_result/pro_result) tao WAITING_STOCK / RETURNED / FAIL_ACCEPT / FAIL_RETURN.',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'Lot ID',
            },
          ],
          requestBody: JSON_BODY('#/components/schemas/IqcDto'),
          responses: {
            201: {
              description: 'Lot sau khi cap nhat trang thai',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/Lot' } },
              },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/lots/{id}/move': {
        post: {
          tags: ['Lots'],
          summary: 'Chuyen lo hang sang ke khac (toan bo hoac mot phan)',
          description: 'Chuyển nguyên lô giữ ID và trạng thái. Chuyển một phần giữ trạng thái và phân bổ số lượng qua các dòng tạm nhập. Nếu có cả lượng nhận và lượng trả, gửi quantityKind khi chuyển một phần. Lô SEND_STOCK bị chặn.',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'Lot ID',
            },
          ],
          requestBody: JSON_BODY('#/components/schemas/MoveDto'),
          responses: {
            201: {
              description: 'Thanh cong',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Ok' } } },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
            409: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/lots/{id}/undo': {
        post: {
          tags: ['Lots'],
          summary:
            'HOAN TAC GAN K Y (Undo Assign 2026-11-07): hard-delete ' +
            'allocation, release receipt mapping, resolve OPEN issue, ' +
            'audit UNDO_ASSIGN — mot transaction. Chan undo khi da co IQC/' +
            'ton kho/tra hang/AOD/movement, hoac khi lot_no da co (2026-11-12: ' +
            'cho CHo IQC chua co lot — allocation_has_lot_no).',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'Lot ID (PK whs_slot_allocation)',
            },
          ],
          requestBody: JSON_BODY('#/components/schemas/UndoDto'),
          responses: {
            200: {
              description:
                'Thanh cong: { ok, allocationId, state: UNDONE | ' +
                'ALREADY_UNDONE, releasedReceiptCount, releasedQty }',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ok: { type: 'boolean', example: true },
                      allocationId: { type: 'string', example: 'al_abc123' },
                      state: {
                        type: 'string',
                        enum: ['UNDONE', 'ALREADY_UNDONE'],
                      },
                      releasedReceiptCount: { type: 'number', example: 1 },
                      releasedQty: { type: 'number', example: 42.2 },
                    },
                  },
                },
              },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
            409: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/slots': {
        get: {
          tags: ['Slots'],
          summary: 'Danh sach ke day du (tach bootstrap, ho tro phan trang)',
          description:
            'IShelfSlot[] — moi ke mot dong, kem thu kho / trang thai. ' +
            '(2026-10-16: endpoint tim ma ke cuoc doi tu /slots sang ' +
            '/slots/search). Khong truen page/pageSize -> mang full; ' +
            'truen -> phan trang SQL (ORDER BY s.code).',
          parameters: PAGE_PARAMS,
          responses: {
            200: {
              description: 'IShelfSlot[] hoac IPaged<IShelfSlot>',
              content: {
                'application/json': {
                  schema: {
                    oneOf: [
                      {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Slot' },
                      },
                      PAGED_SCHEMA('#/components/schemas/Slot'),
                    ],
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Slots'],
          summary: 'MANAGER tạo ô kệ, tầng hoặc dãy',
          description: 'Có mode thì tạo tối đa 110 ô theo nhóm. Có thể gửi lại cùng nội dung. Mã kệ đã tồn tại được trả trong existing. Lời gọi cũ không có mode tạo một ô.',
          requestBody: JSON_BODY('#/components/schemas/CreateSlotDto'),
          responses: {
            200: {
              description: 'Còn ô lỗi hoặc chưa xử lý.',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/SlotBatchResult' } } },
            },
            201: {
              description: 'Tạo hoàn tất.',
              content: { 'application/json': { schema: { oneOf: [
                { $ref: '#/components/schemas/Slot' }, { $ref: '#/components/schemas/SlotBatchResult' },
              ] } } },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            409: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/map': {
        get: {
          tags: ['Slots'],
          summary: 'Tổng quan kệ trên bản đồ',
          description: 'Trả tất cả kệ. lotCount đếm lượt gán đang mở, gồm cả PO chưa có mã lô.',
          responses: {
            200: {
              description: 'Danh sách kết quả.',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        code: { type: 'string' },
                        warehouse: { type: 'string' },
                        row: { type: 'string' },
                        floor: { type: 'integer' },
                        position: { type: 'integer' },
                        active: { type: 'boolean' },
                        locked: { type: 'boolean' },
                        full: { type: 'boolean' },
                        keeperId: { type: 'string', nullable: true },
                        keeperName: { type: 'string', nullable: true },
                        lotCount: { type: 'integer' },
                        statuses: { type: 'array', items: { type: 'string' }, example: ['WAITING_IQC'] },
                        hasIqcFail: { type: 'boolean', description: 'Có lượt gán đang mở với kết luận FAIL_ACCEPT hoặc FAIL_RETURN.' },
                      },
                    },
                  },
                },
              },
            },
            401: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/slots/{code}/lots': {
        get: {
          tags: ['Slots'],
          summary: 'Chi tiết hàng theo mã kệ',
          description: 'Chỉ trả lượt gán đang mở. Trả mảng rỗng nếu không có lượt gán khớp mã kệ.',
          parameters: [{ name: 'code', in: 'path', required: true, schema: { type: 'string' }, example: 'GIF3-A1-01-01' }],
          responses: {
            200: {
              description: 'Danh sách kết quả.',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        shelfCode: { type: 'string' },
                        poNumber: { type: 'string', nullable: true },
                        itemCode: { type: 'string' },
                        material: { type: 'string', nullable: true },
                        lotNo: { type: 'string', nullable: true },
                        unit: { type: 'string', nullable: true },
                        status: { type: 'string' },
                        displayQty: { type: 'number', nullable: true, description: 'IN_STOCK dùng qty_in_stock, RETURNED dùng qty_return, các trạng thái còn lại dùng allocated_qty.' },
                      },
                    },
                  },
                },
              },
            },
            401: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/slots/search': {
        get: {
          tags: ['Slots'],
          summary: 'Tim ma ke theo tu khoa (PO / NPL / vat tu / lo)',
          description:
            'Tra cac ma ke co allocation khop tu khoa: slot_code, lot_no, ' +
            'so don (t8_pur_order1.sheet_no), ma NPL (t8_pur_order2.goods_no), ' +
            'ten hang (t8_bas_goods.goods_name). Tu khoa rong -> mang rong.',
          parameters: [
            {
              name: 'keyword',
              in: 'query',
              schema: { type: 'string' },
              description: 'Tu khoa tim kiem (trim boi server)',
            },
          ],
          responses: {
            200: {
              description: 'Danh sach ma ke (DISTINCT, sap tang dan)',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/SlotSearchResponse' },
                },
              },
            },
          },
        },
      },
      '/api/warehouse/slots/assign-keeper': {
        post: {
          tags: ['Slots'],
          summary: 'MANAGER gan / xoa thu kho cho nhieu ke',
          requestBody: JSON_BODY('#/components/schemas/AssignKeeperDto'),
          responses: {
            201: {
              description: 'Thanh cong',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Ok' } } },
            },
            403: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/slots/{code}': {
        patch: {
          tags: ['Slots'],
          summary: 'Cap nhat trang thai ke (locked / full / active)',
          description:
            'SHELF PERMISSION (Phase 2 2026-10-20, BE enforce): ' +
            'KEEPER chi duoc thao tac ke cua minh HOAC ke chua co chu so huu ' +
            '(keeper_emp_no NULL) — ke cua keeper khac tra ' +
            '403 { error: { code: "no_permission" } }; locked/active chi MANAGER. ' +
            'MANAGER có thể gửi code để đổi mã kệ chưa được sử dụng; đồng bộ WHS và bas_st_bit trong cùng transaction. ' +
            'Code mới phải cùng kho. Kệ có tham chiếu WHS hoặc T8 trả 409 slot_in_use/t8_slot_in_use; mã đích đã tồn tại bị từ chối. ' +
            'Chỉ thao tác đổi mã mới ghi vào T8 và sys_oper_log cùng transaction. Khóa, đầy, hoạt động và phân công thủ kho chỉ cập nhật WHS.',
          parameters: [
            {
              name: 'code',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'Ma ke (VD: GIF3-A1-01-01)',
            },
          ],
          requestBody: JSON_BODY('#/components/schemas/UpdateSlotDto'),
          responses: {
            200: {
              description: 'Thanh cong',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Ok' } } },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            409: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/accounts': {
        get: {
          tags: ['Accounts'],
          summary: 'Danh sach tai khoan (tach bootstrap, ho tro phan trang)',
          description:
            'Chi DOC — moi user da dang nhap deu goi duoc (2026-10-22; truoc day chi MANAGER). ' +
            'Khong truen page/pageSize -> IAccount[] full (ORDER BY r.emp_no). ' +
            'Truen -> { items, total, page, pageSize }.',
          parameters: PAGE_PARAMS,
          responses: {
            200: {
              description: 'IAccount[] hoac IPaged<IAccount>',
              content: {
                'application/json': {
                  schema: {
                    oneOf: [
                      {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Account' },
                      },
                      PAGED_SCHEMA('#/components/schemas/Account'),
                    ],
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['Accounts'],
          summary: 'Chủ quản tạo Thủ kho, IT tạo tài khoản theo vai trò',
          requestBody: JSON_BODY('#/components/schemas/CreateAccountDto'),
          responses: {
            201: {
              description: 'Tai khoan moi (khong tra ve mat khau)',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/Account' } },
              },
            },
            403: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/accounts/employee-lookup': {
        get: {
          tags: ['Accounts'],
          summary: 'Tra cứu nhân viên theo mã NV (MANAGER hoặc IT)',
          parameters: [{
            in: 'query', name: 'employeeCode', required: true,
            schema: { type: 'string', maxLength: 20 },
          }],
          responses: {
            200: {
              description: 'Họ tên từ T8 và tình trạng tài khoản',
              content: { 'application/json': { schema: {
                type: 'object',
                properties: {
                  employeeCode: { type: 'string' },
                  name: { type: 'string' },
                  email: { type: 'string', nullable: true, example: null },
                  accountExists: { type: 'boolean' },
                },
              } } },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/accounts/{id}': {
        patch: {
          tags: ['Accounts'],
          summary: 'MANAGER cap nhat thong tin tai khoan',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          requestBody: JSON_BODY('#/components/schemas/UpdateAccountDto'),
          responses: {
            200: {
              description: 'Thanh cong',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Ok' } } },
            },
            403: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/accounts/change-password': {
        post: {
          tags: ['Accounts'],
          summary: 'Nguoi dung tu doi mat khau cua minh',
          requestBody: JSON_BODY('#/components/schemas/ChangePasswordDto'),
          responses: {
            201: {
              description: 'Thanh cong',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Ok' } } },
            },
            400: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/accounts/{id}/lock': {
        post: {
          tags: ['Accounts'],
          summary: 'MANAGER khoa / mo khoa tai khoan',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          requestBody: JSON_BODY('#/components/schemas/ActorOnlyDto'),
          responses: {
            201: {
              description: 'Thanh cong',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Ok' } } },
            },
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/accounts/{id}/reset-password': {
        post: {
          tags: ['Accounts'],
          summary: 'MANAGER dat lai mat khau cho nguoi khac',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          requestBody: JSON_BODY('#/components/schemas/ResetPasswordDto'),
          responses: {
            201: {
              description: 'Thanh cong',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Ok' } } },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/activity': {
        get: {
          tags: ['Activity'],
          summary: 'Tim kiem + phan trang nhat ky thao tac',
          description:
            'Tu khoa khop case-insensitive tren po_number / user_name / ' +
            'emp_no / slot_code / detail / action_key. ' +
            'Tham so khong hop le tu ve mac dinh: page < 1 -> 1, ' +
            'pageSize kem 5..100 (mac dinh 20).',
          parameters: [
            {
              name: 'keyword',
              in: 'query',
              schema: { type: 'string' },
              description: 'Tu khoa (so don / nguoi dung / ma ke / chi tiet...)',
            },
            {
              name: 'page',
              in: 'query',
              schema: { type: 'integer', default: 1, minimum: 1 },
            },
            {
              name: 'pageSize',
              in: 'query',
              schema: { type: 'integer', default: 20, minimum: 5, maximum: 100 },
            },
          ],
          responses: {
            200: {
              description: 'Danh sach nhat ky phan trang',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ActivityPage' },
                },
              },
            },
          },
        },
      },
      '/api/warehouse/activity/qr-print': {
        post: {
          tags: ['Activity'],
          summary: 'MANAGER ghi nhat ky in QR cho nhieu ke',
          requestBody: JSON_BODY('#/components/schemas/PrintQrDto'),
          responses: {
            201: {
              description: 'Thanh cong',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/Ok' } } },
            },
            403: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/materials': {
        get: {
          tags: ['Materials'],
          summary: 'Danh sách loại NPL và thủ kho phụ trách',
          description: 'Mặc định trả tối đa 100 loại NPL. Khi có từ khóa, trả các loại có tên chứa từ khóa. Sắp theo mã loại.',
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Tìm theo một phần tên loại NPL.' },
          ],
          responses: {
            200: {
              description: 'Danh sách và số dòng trả về.',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/MaterialList' } },
              },
            },
            401: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/materials/assign-keeper': {
        post: {
          tags: ['Materials'],
          summary: 'Gán / đổi thủ kho phụ trách NPL (chỉ MANAGER)',
          description:
            'Validate goodsType tồn tại trong bas_goods_type (400 goods_type_not_found); ' +
            'keeperEmpNo là KEEPER còn hoạt động (400 invalid_keeper). ' +
            'Cập nhật phân công hiện tại hoặc thêm dòng đầu tiên. Ghi nhật ký vào whs_activity trong cùng transaction. Trả ' +
            '{ material } full shape.',
          requestBody: JSON_BODY('#/components/schemas/AssignMaterialKeeperDto'),
          responses: {
            201: {
              description: '{ material } — IMaterialItem sau khi gán',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      material: { $ref: '#/components/schemas/Material' },
                    },
                  },
                },
              },
            },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/materials/end-assignment': {
        post: {
          tags: ['Materials'],
          summary: 'Bỏ phân công thủ kho theo loại NPL (chỉ MANAGER)',
          requestBody: JSON_BODY('#/components/schemas/EndMaterialAssignmentDto'),
          responses: {
            201: { description: 'Đã bỏ phân công. Trả đối tượng material với isAssigned bằng false.' },
            400: ERROR_RESPONSE,
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/materials/{goodsType}/history': {
        get: {
          tags: ['Materials'],
          summary: 'Lịch sử phân công của 1 NPL (chỉ MANAGER)',
          description:
            'Sắp theo assignedAt giảm dần. Dòng hiện tại có endedAt = null. Đọc thay đổi mới từ whs_activity và giữ lịch sử cũ. ' +
            'goodsType không tồn tại trong bas_goods_type -> 404 goods_type_not_found.',
          parameters: [
            {
              name: 'goodsType',
              in: 'path',
              required: true,
              schema: { type: 'string' },
              description: 'Mã loại NPL (bas_goods_type.goods_type)',
            },
          ],
          responses: {
            200: {
              description: '{ items } — IMaterialHistoryEntry[]',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      items: {
                        type: 'array',
                        items: {
                          $ref: '#/components/schemas/MaterialHistoryEntry',
                        },
                      },
                    },
                  },
                },
              },
            },
            403: ERROR_RESPONSE,
            404: ERROR_RESPONSE,
          },
        },
      },
      '/api/warehouse/reset': {
        post: {
          tags: ['Bootstrap'],
          summary: 'Reset du lieu ve seed ban dau (demo)',
          requestBody: JSON_BODY('#/components/schemas/ActorOnlyDto'),
          responses: {
            201: {
              description: 'Du lieu sau khi reset (bootstrap)',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/Bootstrap' } },
              },
            },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        AuthToken: {
          type: 'apiKey',
          in: 'header',
          name: 'x-auth-token',
          description: 'JWT (HS256, han 365 ngay) nhan tu POST /api/warehouse/auth/login',
        },
      },
      schemas: {
        Error: ERROR_SCHEMA,
        LoginResponse: LOGIN_RESPONSE_SCHEMA,
        MeResponse: ME_RESPONSE_SCHEMA,
        LoginDto: {
          type: 'object',
          required: ['empNo', 'password'],
          properties: {
            empNo: {
              type: 'string',
              example: 'TEST-MGR',
              description: 'Ma nhan su (whs_user_role.emp_no) — TEST-MGR = MANAGER, TEST-KPR = KEEPER',
            },
            password: { type: 'string', example: '123456' },
          },
        },
        Ok: OK_SCHEMA,
        Account: ACCOUNT_SCHEMA,
        Slot: SLOT_SCHEMA,
        Lot: LOT_SCHEMA,
        Po: PO_SCHEMA,
        Activity: ACTIVITY_SCHEMA,
        Bootstrap: BOOTSTRAP_SCHEMA,
        PoLinePage: PO_LINE_PAGE_SCHEMA,
        SlotSearchResponse: SLOT_SEARCH_SCHEMA,
        ActivityPage: ACTIVITY_PAGE_SCHEMA,
        Material: MATERIAL_SCHEMA,
        MaterialHistoryEntry: MATERIAL_HISTORY_SCHEMA,
        MaterialList: MATERIAL_LIST_SCHEMA,
        EndMaterialAssignmentDto: {
          type: 'object',
          required: ['goodsType', 'keeperEmpNo'],
          properties: { goodsType: { type: 'string' }, keeperEmpNo: { type: 'string' } },
        },
        AssignMaterialKeeperDto: {
          type: 'object',
          required: ['goodsType', 'keeperEmpNo'],
          properties: {
            slotRow: { type: 'string', nullable: true, maxLength: 5, example: 'A1', description: 'Dãy thuộc kho GIF3. Bỏ trường để giữ dãy hiện tại, gửi null để bỏ dãy.' },
            goodsType: {
              type: 'string',
              example: 'M1',
              description: 'Mã loại NPL tồn tại trong bas_goods_type.',
            },
            note: { type: 'string', maxLength: 200, description: 'Ghi chú phân công.' },
            keeperEmpNo: {
              type: 'string',
              example: 'TEST-KPR',
              description: 'Mã nhân sự thủ kho (whs_user_role: KEEPER, active, không khóa)',
            },
          },
        },
        // ActorOnlyDto da bo — actorId lay tu token (2026-10-20).
        ActorOnlyDto: { type: 'object', properties: {} },
        AssignDto: {
          type: 'object',
          required: ['poId', 'slotCode', 'qty'],
          properties: {
            poId: {
              type: 'string',
              example: '18',
              description:
                'ID dòng PO t8_pur_order2.id (so). po_id + goods_no lay tu PO, KHONG phai tu notice.',
            },
            slotCode: { type: 'string', example: 'GIF3-A1-02-02' },
            qty: { type: 'number', example: 100 },
            lotCode: {
              type: 'string',
              deprecated: true,
              example: 'LOT-261012',
              description:
                'DEPRECATED (2026-10-29) — backend IGNORE truong nay. Business lot chi den tu pur_notice2.made_lot sau khi Receipt Worker sync; FE legacy van gui thi khong ghi, khong log.',
            },
            note: { type: 'string', description: 'Ghi chu (optional)' },
          },
        },
        IqcDto: {
          type: 'object',
          required: ['decision'],
          description:
            'T8 SIMULATOR ONLY — production (DB_MODE=sqlserver) tra loi 403 iqc_manual_disabled; IQC that den tu T8 qua IQC Auto Sync Worker theo adj_result/pro_result (PASS / EXEMPT / FAIL_ACCEPT / FAIL_RETURN). Enum FAIL_PENDING la simulator-only, khong co trong business production.',
          properties: {
            decision: {
              type: 'string',
              enum: ['PASS', 'FAIL_PENDING', 'EXEMPT', 'RETURN'],
              description: 'SIMULATOR enum — khong ap dung cho production T8.',
            },
          },
        },
        MoveDto: {
          type: 'object',
          required: ['targetSlotCode', 'qty'],
          properties: {
            targetSlotCode: { type: 'string', example: 'GIF3-A1-02-02' },
            qty: { type: 'number', example: 50 },
            quantityKind: { type: 'string', enum: ['STOCK', 'RETURN'], description: 'Khi chuyển một phần dòng có cả lượng nhận và lượng trả, chọn phần cần chuyển.' },
          },
        },
        UndoDto: {
          type: 'object',
          required: ['reason'],
          description:
            'HOAN TAC GAN K Y (2026-11-07) — reason bat buoc, toi da 200 ky tu',
          properties: {
            reason: {
              type: 'string',
              example: 'Gan nham k y, can gan lai',
              maxLength: 200,
            },
          },
        },
        CreateSlotDto: {
          type: 'object',
          required: ['warehouse', 'row'],
          description: 'CELL cần floor và position. FLOOR cần floor và positionCount. ROW tạo tầng 01–04 và cần positionCount. Form mới gửi floor và position bằng chuỗi hai chữ số, ví dụ 01 và 02. Request cũ cần floor và position.',
          properties: {
            warehouse: { type: 'string', example: 'GIF3' },
            row: { type: 'string', example: 'A1' },
            mode: { type: 'string', enum: ['CELL', 'FLOOR', 'ROW'] },
            floor: { oneOf: [{ type: 'string' }, { type: 'integer' }], description: 'FE gửi tầng dạng hai chữ số.', example: '01' },
            position: { oneOf: [{ type: 'string' }, { type: 'integer' }], description: 'FE thêm số 0 trước vị trí một chữ số.', example: '02' },
            positionCount: { type: 'integer', minimum: 1, maximum: 99, example: 25 },
          },
        },
        SlotBatchResult: {
          type: 'object',
          required: ['createdCount', 'slots', 'existing', 'failed', 'pending'],
          properties: {
            createdCount: { type: 'integer' },
            slots: { type: 'array', items: { $ref: '#/components/schemas/Slot' } },
            failed: { type: 'array', items: { type: 'object', properties: { code: { type: 'string' }, error: { type: 'string' } } } },
            existing: { type: 'array', items: { type: 'string' }, description: 'Mã ô đã tồn tại và được bỏ qua.' },
            pending: { type: 'array', items: { type: 'string' } },
          },
        },
        AssignKeeperDto: {
          type: 'object',
          required: ['codes'],
          properties: {
            codes: {
              type: 'array',
              items: { type: 'string' },
              example: ['GIF3-A1-01-01', 'GIF3-A1-01-02'],
            },
            keeperId: {
              type: 'string',
              nullable: true,
              example: 'k2',
              description: 'Bo trong / null = xoa thu kho khoi ke',
            },
          },
        },
        UpdateSlotDto: {
          type: 'object',
          properties: {
            code: {
              type: 'string', maxLength: 20, example: 'GIF3-A1-01-07',
              description: 'MANAGER đổi mã kệ chưa có dữ liệu tham chiếu; phải cùng kho, định dạng kho-dãy-tầng-vị trí.',
            },
            locked: { type: 'boolean', description: 'Khoa ke (chi ke trong)' },
            full: { type: 'boolean', description: 'Danh dau ke day' },
            active: { type: 'boolean', description: 'Vo hieu hoa / kich hoat ke' },
          },
        },
        CreateAccountDto: {
          type: 'object',
          required: ['employeeCode'],
          properties: {
            employeeCode: { type: 'string', minLength: 1, maxLength: 20, example: 'TK003' },
            role: { type: 'string', enum: ['KEEPER', 'MANAGER', 'IT'], description: 'Bắt buộc với IT' },
            password: { type: 'string', format: 'password', minLength: 6, maxLength: 60, writeOnly: true,
              description: 'Mật khẩu ban đầu bắt buộc với IT' },
          },
        },
        UpdateAccountDto: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            employeeCode: { type: 'string' },
            email: { type: 'string' },
          },
        },
        ChangePasswordDto: {
          type: 'object',
          required: ['newPassword', 'confirm'],
          properties: {
            newPassword: { type: 'string', minLength: 6 },
            confirm: { type: 'string' },
          },
        },
        ResetPasswordDto: {
          type: 'object',
          required: ['newPassword'],
          properties: {
            newPassword: { type: 'string', minLength: 6 },
          },
        },
        PrintQrDto: {
          type: 'object',
          required: ['codes'],
          properties: {
            codes: {
              type: 'array',
              items: { type: 'string' },
              example: ['GIF3-A1-01-01'],
            },
          },
        },
      },
    },
  };
}

module.exports = { buildSwaggerSpec };
