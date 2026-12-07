/**
 * Chuyen year/month thanh khoang ngay [start, end) de loc theo thang.
 * Tra null khi tham so khong hop le de caller tu quyet dinh cach bao loi.
 */

'use strict';

const pad = (value) => String(value).padStart(2, '0');

// start = ngay dau thang, end = ngay dau thang ke tiep (dang YYYY-MM-DD).
function monthRange(year, month) {
  if (!Number.isInteger(year) || !Number.isInteger(month)) return null;
  if (year < 1753 || year > 9999) return null;
  if (month < 1 || month > 12) return null;
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  return {
    start: `${String(year).padStart(4, '0')}-${pad(month)}-01`,
    end: `${String(nextYear).padStart(4, '0')}-${pad(nextMonth)}-01`,
  };
}

module.exports = { monthRange };
