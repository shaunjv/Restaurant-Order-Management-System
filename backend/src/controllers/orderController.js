const pool = require('../config/db');

const VALID_ORDER_STATUSES = ['pending', 'preparing', 'served', 'paid', 'cancelled'];
const ACTIVE_STATUSES = ['pending', 'preparing', 'served'];

const getAllOrders = async (req, res, next) => {
  try {
    const { status, table_id } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('o.status = ?');
      params.push(status);
    }
    if (table_id) {
      conditions.push('o.table_id = ?');
      params.push(table_id);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [orders] = await pool.query(
      `SELECT o.*, t.number AS table_number
       FROM orders o
       JOIN \`tables\` t ON o.table_id = t.id
       ${whereClause}
       ORDER BY o.created_at DESC`,
      params
    );

    if (orders.length === 0) {
      return res.json([]);
    }

    const orderIds = orders.map((o) => o.id);
    const placeholders = orderIds.map(() => '?').join(', ');

    const [items] = await pool.query(
      `SELECT oi.*, mi.name AS menu_item_name
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.order_id IN (${placeholders})`,
      orderIds
    );

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: items.filter((item) => item.order_id === order.id),
    }));

    res.json(ordersWithItems);
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [orders] = await pool.query(
      `SELECT o.*, t.number AS table_number
       FROM orders o
       JOIN \`tables\` t ON o.table_id = t.id
       WHERE o.id = ?`,
      [id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const [items] = await pool.query(
      `SELECT oi.*, mi.name AS menu_item_name
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.order_id = ?`,
      [id]
    );

    res.json({ ...orders[0], items });
  } catch (err) {
    next(err);
  }
};

const createOrder = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    const { table_id, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items must be a non-empty array' });
    }

    // Validate table exists and is not reserved
    const [tables] = await connection.query(
      'SELECT * FROM `tables` WHERE id = ?',
      [table_id]
    );
    if (tables.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }
    if (tables[0].status === 'reserved') {
      return res.status(400).json({ error: 'Cannot create order for a reserved table' });
    }

    await connection.beginTransaction();

    // 1. Insert the order
    const [orderResult] = await connection.query(
      'INSERT INTO orders (table_id, status, total_amount) VALUES (?, ?, ?)',
      [table_id, 'pending', 0.00]
    );
    const orderId = orderResult.insertId;

    let totalAmount = 0;

    // 2 & 3. For each item, fetch price and insert order_item
    for (const item of items) {
      const { menu_item_id, quantity } = item;

      if (!menu_item_id || !quantity || quantity <= 0) {
        throw Object.assign(new Error('Each item must have a valid menu_item_id and quantity'), { status: 400 });
      }

      const [menuItems] = await connection.query(
        'SELECT id, price, available FROM menu_items WHERE id = ?',
        [menu_item_id]
      );
      if (menuItems.length === 0) {
        throw Object.assign(new Error(`Menu item ${menu_item_id} not found`), { status: 404 });
      }

      const menuItem = menuItems[0];
      const itemPrice = parseFloat(menuItem.price);

      await connection.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, menu_item_id, quantity, itemPrice]
      );

      totalAmount += itemPrice * quantity;
    }

    // 4 & 5. Update total
    await connection.query(
      'UPDATE orders SET total_amount = ? WHERE id = ?',
      [parseFloat(totalAmount.toFixed(2)), orderId]
    );

    // 6. Mark table as occupied
    await connection.query(
      "UPDATE `tables` SET status = 'occupied' WHERE id = ?",
      [table_id]
    );

    await connection.commit();

    // Fetch and return full order with items
    const [newOrder] = await connection.query(
      `SELECT o.*, t.number AS table_number
       FROM orders o
       JOIN \`tables\` t ON o.table_id = t.id
       WHERE o.id = ?`,
      [orderId]
    );

    const [orderItems] = await connection.query(
      `SELECT oi.*, mi.name AS menu_item_name
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.order_id = ?`,
      [orderId]
    );

    res.status(201).json({ ...newOrder[0], items: orderItems });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !VALID_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${VALID_ORDER_STATUSES.join(', ')}`,
      });
    }

    const [existing] = await pool.query(
      `SELECT o.*, t.number AS table_number
       FROM orders o JOIN \`tables\` t ON o.table_id = t.id
       WHERE o.id = ?`,
      [id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

    // If order is paid or cancelled, check if table should be freed
    if (status === 'paid' || status === 'cancelled') {
      const tableId = existing[0].table_id;
      const placeholders = ACTIVE_STATUSES.map(() => '?').join(', ');
      const [otherActive] = await pool.query(
        `SELECT id FROM orders
         WHERE table_id = ? AND id != ? AND status IN (${placeholders})
         LIMIT 1`,
        [tableId, id, ...ACTIVE_STATUSES]
      );

      if (otherActive.length === 0) {
        await pool.query("UPDATE `tables` SET status = 'available' WHERE id = ?", [tableId]);
      }
    }

    const [updatedOrder] = await pool.query(
      `SELECT o.*, t.number AS table_number
       FROM orders o JOIN \`tables\` t ON o.table_id = t.id
       WHERE o.id = ?`,
      [id]
    );

    const [items] = await pool.query(
      `SELECT oi.*, mi.name AS menu_item_name
       FROM order_items oi
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.order_id = ?`,
      [id]
    );

    res.json({ ...updatedOrder[0], items });
  } catch (err) {
    next(err);
  }
};

const deleteOrder = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const tableId = existing[0].table_id;

    await pool.query('DELETE FROM orders WHERE id = ?', [id]);

    // Check if table has remaining active orders
    const placeholders = ACTIVE_STATUSES.map(() => '?').join(', ');
    const [remainingActive] = await pool.query(
      `SELECT id FROM orders
       WHERE table_id = ? AND status IN (${placeholders})
       LIMIT 1`,
      [tableId, ...ACTIVE_STATUSES]
    );

    if (remainingActive.length === 0) {
      await pool.query("UPDATE `tables` SET status = 'available' WHERE id = ?", [tableId]);
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  deleteOrder,
};
