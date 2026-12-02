const StockRepository = require('./stock.repository')


class StockService {
    // dashboard trạng thái tồn kho tổng quan theo năm có kèm theo từng tháng theo năm
    async DashboardStatusInStock() {
        // lấy danh sách trạng thái tổng quan theo năm
        const rows = await StockRepository.StatusInStock();
        const groups = new Map();
        // với mỗi nhóm mã NPL, lấy chi tiết theo từng tháng trong năm
        for (const { mat_group, wh_year, stock_usd } of rows) {
            if (!groups.has(mat_group)) {
                groups.set(mat_group, { mat_group, years: [] });
            }

            const detail = await StockRepository.TrendInStock(wh_year, mat_group);

            groups.get(mat_group).years.push({
                wh_year,
                stock_usd,
                months: detail.map(({ wh_month, thang, stock_usd }) => ({
                    wh_month,
                    thang,
                    stock_usd,
                })),
            });
        }
        return [...groups.values()];

    }
}
module.exports = new StockService()