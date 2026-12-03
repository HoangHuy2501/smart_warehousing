const { getPool, sql } = require('../../config/db-giBI.config')
const pagination = require('../../util/pagination')

const { executeSqlServerRequest } = require('../../config/db');

class StockRepository {
    // dashboard trạng thái tồn kho tổng quan
    async StatusInStock() {
        const pool = await getPool();
        const result = await pool.request().query(`
            SET NOCOUNT ON;
                select left(st.goods_no, 2) as mat_group, year(st.stock_in_date) as wh_year, sum(st.end_usd) as stock_usd
                from bi_stock st with (nolock)
                where st.st_no = '101'  and st.end_qty > 0  and left(st.goods_no, 2) in ('M1', 'M2', 'M3', 'M4', 'M5', 'M6')
                and st.stock_in_date >= datefromparts(year(getdate()) - 3, 1, 1)   -- từ 2023
                group by left(st.goods_no, 2), year(st.stock_in_date)
                order by mat_group, wh_year desc;
                `)
        return result.recordset;
    }
    // dashboard xu hướng nhập hàng qua hàng tháng theo năm và mã NPL
    async TrendInStock(year, goodsNO) {
        const pool = await getPool();
        const result = await pool.request()
            .input('year', sql.Int, year)
            .input('goodsNO', sql.VarChar, goodsNO)
            .query(`
                    SET NOCOUNT ON;
                    select left(st.goods_no, 2)as mat_group, month(st.stock_in_date) as wh_month,N'Tháng ' + cast(month(st.stock_in_date) as nvarchar(2)) as thang, sum(st.end_usd) as stock_usd, YEAR(st.stock_in_date) as yearr
                    from bi_stock st with (nolock)
                    where st.st_no = '101' and st.end_qty > 0  and left(st.goods_no, 2) = (@goodsNo)
                        and st.stock_in_date >= datefromparts(@year, 1, 1)  and st.stock_in_date <  datefromparts(@year + 1, 1, 1)
                    group by left(st.goods_no, 2), month(st.stock_in_date), YEAR(st.stock_in_date)
                    order by mat_group, wh_month;
                `)
        return result.recordset;
    }
    // dashboard danh sách bảng chi tiết tồn kho
    async DetailInStock({ page, pageSize, keyword } = {}) {
        const term = typeof keyword === 'string' ? keyword.trim() : '';
        const pattern = term ? `%${term}%` : null;
        const query = `
            select st.made_lot as [Mat Lot.], st.goods_type_desc as [Mat Type], st.goods_no as [Mat No.], st.goods_name as [Mat Name], 
            st.stock_in_date as [PO WH Date], datediff(day, st.stock_in_date, getdate()) as [Stock Days], st.end_qty as [Stock Qty]
            from bi_stock st with (nolock)
            where st.st_no = '101'  and st.end_qty > 0  and left(st.goods_no, 2) in ('M1', 'M2', 'M3', 'M4', 'M5', 'M6')
            and st.stock_in_date >= datefromparts(year(getdate()) - 3, 1, 1)
            AND (
                CAST(? AS NVARCHAR(4000)) IS NULL
                OR st.made_lot LIKE ?
                OR st.goods_type_desc LIKE ?
                OR st.goods_no LIKE ?
            )
        `;
        const pool = await getPool();
        return pagination({
            query, params: [pattern, pattern, pattern, pattern], page, pageSize,
            orderBy: '[Stock Days] DESC, [Mat No.], [Mat Lot.]',
            executeQuery: (text, params) => executeSqlServerRequest(pool.request(), text, params),
        });
    }
    // tổng usd tồn kho từ năm 2023 đến nay
    async TotalStockUSD() {
        const pool = await getPool();
        const result = await pool.request().query(`
            select sum(st.end_usd) as stock_usd
            from bi_stock st with (nolock)
            where st.st_no = '101'  and st.end_qty > 0  and left(st.goods_no, 2) in ('M1', 'M2', 'M3', 'M4', 'M5', 'M6')
            and st.stock_in_date >= datefromparts(year(getdate()) - 3, 1, 1)   -- từ 2023
        `)
        return result.recordset;
    }
    // tổng usd tồn kho hơn 1 tháng
    async TotalStockUSDOverOneMonth() {
        const pool = await getPool();
        const result = await pool.request().query(`
        SELECT  sum(st.end_usd) as stockOverOneMonth
        FROM bi_stock st WITH (NOLOCK)
        WHERE st.st_no = '101'
            AND st.end_qty > 0
            AND LEFT(st.goods_no, 2) IN ('M1', 'M2', 'M3', 'M4', 'M5', 'M6')
            AND st.stock_in_date >= DATEFROMPARTS(YEAR(GETDATE()) - 3, 1, 1)
            AND st.stock_in_date < DATEADD(DAY, -30, GETDATE());
        `)
        return result.recordset;
    }
}
module.exports = new StockRepository()