const pool = require('../config/db');

const VALID_CATEGORIES = ['Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Side'];

const getAllItems = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM menu_items ORDER BY category, name'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

const getItemById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM menu_items WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const createItem = async (req, res, next) => {
  try {
    const { name, category, price, available = 1 } = req.body;

    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
      });
    }
    if (isNaN(parseFloat(price)) || parseFloat(price) < 0) {
      return res.status(400).json({ error: 'Price must be a non-negative number' });
    }

    const [result] = await pool.query(
      'INSERT INTO menu_items (name, category, price, available) VALUES (?, ?, ?, ?)',
      [name, category, parseFloat(price), available ? 1 : 0]
    );

    const [newItem] = await pool.query(
      'SELECT * FROM menu_items WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json(newItem[0]);
  } catch (err) {
    next(err);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const { name, category, price, available } = req.body;
    const { id } = req.params;

    if (category && !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
      });
    }

    const [existing] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    const item = existing[0];
    const updatedName = name !== undefined ? name : item.name;
    const updatedCategory = category !== undefined ? category : item.category;
    const updatedPrice = price !== undefined ? parseFloat(price) : item.price;
    const updatedAvailable = available !== undefined ? (available ? 1 : 0) : item.available;

    await pool.query(
      'UPDATE menu_items SET name = ?, category = ?, price = ?, available = ? WHERE id = ?',
      [updatedName, updatedCategory, updatedPrice, updatedAvailable, id]
    );

    const [updatedItem] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    res.json(updatedItem[0]);
  } catch (err) {
    next(err);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    // Check for active order_items referencing this menu item
    const [activeOrderItems] = await pool.query(
      `SELECT oi.id FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       WHERE oi.menu_item_id = ?
         AND o.status IN ('pending', 'preparing', 'served')
       LIMIT 1`,
      [id]
    );

    if (activeOrderItems.length > 0) {
      return res.status(400).json({
        error: 'Cannot delete menu item: it is referenced by active orders',
      });
    }

    await pool.query('DELETE FROM menu_items WHERE id = ?', [id]);
    res.json({ message: 'Menu item deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const toggleAvailable = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    const newAvailable = existing[0].available ? 0 : 1;
    await pool.query('UPDATE menu_items SET available = ? WHERE id = ?', [newAvailable, id]);

    const [updatedItem] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    res.json(updatedItem[0]);
  } catch (err) {
    next(err);
  }
};

const getMenuSalesStats = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        m.id,
        m.name,
        m.category,
        m.price,
        m.available,
        COALESCE(SUM(oi.quantity), 0) as total_sold,
        COALESCE(SUM(oi.quantity * oi.price), 0) as total_revenue,
        COUNT(DISTINCT oi.order_id) as order_count
      FROM menu_items m
      LEFT JOIN order_items oi ON m.id = oi.menu_item_id
      LEFT JOIN orders o ON oi.order_id = o.id 
        AND o.status NOT IN ('cancelled')
      GROUP BY m.id, m.name, m.category, m.price, m.available
      ORDER BY total_sold DESC
    `);
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  toggleAvailable,
  getMenuSalesStats,
};
