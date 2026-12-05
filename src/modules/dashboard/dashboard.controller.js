'use strict';
const PoRepository = require('../po/po.repository');
const StockRepository = require('../stock/stock.repository');
const { ApiError } = require('../../util/api-error');
// dashboard đếm tổng kệ trống, giá trị po tồn kho, giá trị tồn kho hơn 1 háng, giá trị lô hàng giao sớm, lô hàng fail chưa xử lý, lô hàng về sớm trogn tuần
async function DashboardCountStatusPOAndStock(req, res) {
    const [sumEarlyPoReceiptAndEmptySlotsAndTotalReceiptNext7Days, TotalStockUSDAndUSDOverOneMonth] = await Promise.all([
        PoRepository.sumEarlyPoReceiptAndEmptySlotsAndTotalReceiptNext7Days(),
        StockRepository.TotalStockUSDAndUSDOverOneMonth(),
    ]);
    res.json({
        emptySlotCount: sumEarlyPoReceiptAndEmptySlotsAndTotalReceiptNext7Days?.[0]?.empty_slot_count ?? 0,
        totalEarlyPoReceipt: sumEarlyPoReceiptAndEmptySlotsAndTotalReceiptNext7Days?.[0]?.totalEarlyPoReceipt ?? 0,
        totalReceiptNext7Days: sumEarlyPoReceiptAndEmptySlotsAndTotalReceiptNext7Days?.[0]?.totalReceiptNext7Days ?? 0,
        stockUsd: TotalStockUSDAndUSDOverOneMonth?.[0]?.stock_usd ?? 0,
        stockOverOneMonth: TotalStockUSDAndUSDOverOneMonth?.[0]?.stockOverOneMonth ?? 0,
        totalFailNotService: 0,
    });
}
module.exports = {
    DashboardCountStatusPOAndStock
};
