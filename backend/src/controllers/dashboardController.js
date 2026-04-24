const pool = require('../config/db');

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      todayOrdersResult,
      revenueTodayResult,
      tableStatsResult,
      orderStatsResult,
      recentOrdersResult,
      popularItemsResult,
      revenueByDayResult,
    ] = await Promise.all([
      // Query 1a: Total orders today
      pool.query(
        `SELECT COUNT(*) AS total_orders_today
         FROM orders
         WHERE DATE(created_at) = CURDATE()`
      ),

      // Query 1b: Revenue today (paid only)
      pool.query(
        `SELECT COALESCE(SUM(total_amount), 0) AS revenue_today
         FROM orders
         WHERE status = 'paid'
           AND DATE(created_at) = CURDATE()`
      ),

      // Query 1c: Table stats
      pool.query(
        `SELECT
           SUM(status = 'occupied')  AS tables_occupied,
           SUM(status = 'available') AS tables_available,
           SUM(status = 'reserved')  AS tables_reserved
         FROM \`tables\``
      ),

      // Query 1d: Order status breakdown
      pool.query(
        `SELECT
           SUM(status = 'pending')   AS pending_orders,
           SUM(status = 'preparing') AS preparing_orders,
           SUM(status = 'served')    AS served_orders
         FROM orders`
      ),

      // Query 2: Recent 5 orders
      pool.query(
        `SELECT o.id, o.status, o.total_amount, o.created_at,
                t.number AS table_number
         FROM orders o
         JOIN \`tables\` t ON o.table_id = t.id
         ORDER BY o.created_at DESC
         LIMIT 5`
      ),

      // Query 3: Top 5 popular items
      pool.query(
        `SELECT oi.menu_item_id, m.name,
                SUM(oi.quantity) AS total_ordered
         FROM order_items oi
         JOIN menu_items m ON oi.menu_item_id = m.id
         GROUP BY oi.menu_item_id, m.name
         ORDER BY total_ordered DESC
         LIMIT 5`
      ),

      // Query 4: Revenue by day (last 7 days)
      pool.query(
        `SELECT DATE(created_at) AS date,
                COALESCE(SUM(total_amount), 0) AS revenue
         FROM orders
         WHERE status = 'paid'
           AND created_at >= NOW() - INTERVAL 7 DAY
         GROUP BY DATE(created_at)
         ORDER BY date ASC`
      ),
    ]);

    const [todayOrdersRows]  = todayOrdersResult;
    const [revenueTodayRows] = revenueTodayResult;
    const [tableStatsRows]   = tableStatsResult;
    const [orderStatsRows]   = orderStatsResult;
    const [recentOrders]     = recentOrdersResult;
    const [popularItems]     = popularItemsResult;
    const [revenueByDay]     = revenueByDayResult;

    const todayOrders  = todayOrdersRows[0]  || {};
    const revenueToday = revenueTodayRows[0] || {};
    const tableStats   = tableStatsRows[0]   || {};
    const orderStats   = orderStatsRows[0]   || {};

    res.json({
      stats: {
        total_orders_today: Number(todayOrders.total_orders_today  || 0),
        revenue_today:      Number(revenueToday.revenue_today       || 0),
        tables_occupied:    Number(tableStats.tables_occupied        || 0),
        tables_available:   Number(tableStats.tables_available       || 0),
        tables_reserved:    Number(tableStats.tables_reserved        || 0),
        pending_orders:     Number(orderStats.pending_orders         || 0),
        preparing_orders:   Number(orderStats.preparing_orders       || 0),
        served_orders:      Number(orderStats.served_orders          || 0),
      },
      recent_orders:  recentOrders  || [],
      popular_items:  popularItems  || [],
      revenue_by_day: revenueByDay  || [],
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats };
