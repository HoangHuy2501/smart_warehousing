const { getPool, sql } = require('../../config/db-giBI.config')
const pagination = require('../../util/pagination')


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
}
module.exports = new StockRepository()