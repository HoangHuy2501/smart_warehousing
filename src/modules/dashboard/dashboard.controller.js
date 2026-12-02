'use strict';
const PoRepository = require('../po/po.repository');
const SlotsRepository = require('../slots/slot.repository');
const StockRepository = require('../stock/stock.repository');
const { ApiError } = require('../../util/api-error');
// dashboard đếm tổng kệ trống, giá trị po tồn kho, giá trị tồn kho hơn 1 háng, giá trị lô hàng giao sớm, lô hàng fail chưa xử lý, lô hàng về sớm trogn tuần
async function DashboardCountStatusPOAndStock(req, res) {
    const [emptySlotCount, totalEarlyPoReceipt, totalReceiptNext7Days, stockUsd,
        stockOverOneMonth] = await Promise.all([
            SlotsRepository.countEmptySlots(),
            PoRepository.sumEarlyPoReceipt(),
            PoRepository.countPoReceiptNext7Days(),
            StockRepository.TotalStockUSD(),
            StockRepository.TotalStockUSDOverOneMonth()
        ]);
    res.json({
        emptySlotCount,
        totalEarlyPoReceipt,
        totalReceiptNext7Days,
        stockUsd,
        stockOverOneMonth,
        totalFailNotService: 0
    });
}
module.exports = {
    DashboardCountStatusPOAndStock
};
