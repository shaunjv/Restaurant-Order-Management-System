const pool = require('../config/db');

const VALID_STATUSES = ['available', 'occupied', 'reserved'];

const getAllTables = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM `tables` ORDER BY number');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

const getTableById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM `tables` WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const createTable = async (req, res, next) => {
  try {
    const { number, capacity, status = 'available' } = req.body;

    if (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0) {
      return res.status(400).json({ error: 'Capacity must be a positive integer' });
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    // Check for duplicate table number
    const [duplicate] = await pool.query(
      'SELECT id FROM `tables` WHERE number = ?',
      [number]
    );
    if (duplicate.length > 0) {
      return res.status(409).json({ error: `Table number ${number} already exists` });
    }

    const [result] = await pool.query(
      'INSERT INTO `tables` (number, capacity, status) VALUES (?, ?, ?)',
      [number, Number(capacity), status]
    );

    const [newTable] = await pool.query('SELECT * FROM `tables` WHERE id = ?', [result.insertId]);
    res.status(201).json(newTable[0]);
  } catch (err) {
    next(err);
  }
};

const updateTable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { number, capacity, status } = req.body;

    const [existing] = await pool.query('SELECT * FROM `tables` WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const table = existing[0];
    const updatedNumber = number !== undefined ? number : table.number;
    const updatedCapacity = capacity !== undefined ? Number(capacity) : table.capacity;
    const updatedStatus = status !== undefined ? status : table.status;

    // Check duplicate number if number is being changed
    if (number !== undefined && Number(number) !== table.number) {
      const [dup] = await pool.query(
        'SELECT id FROM `tables` WHERE number = ? AND id != ?',
        [number, id]
      );
      if (dup.length > 0) {
        return res.status(409).json({ error: `Table number ${number} already exists` });
      }
    }

    await pool.query(
      'UPDATE `tables` SET number = ?, capacity = ?, status = ? WHERE id = ?',
      [updatedNumber, updatedCapacity, updatedStatus, id]
    );

    const [updatedTable] = await pool.query('SELECT * FROM `tables` WHERE id = ?', [id]);
    res.json(updatedTable[0]);
  } catch (err) {
    next(err);
  }
};

const deleteTable = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM `tables` WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }

    // Check for active orders on this table
    const [activeOrders] = await pool.query(
      `SELECT id FROM orders
       WHERE table_id = ? AND status IN ('pending', 'preparing', 'served')
       LIMIT 1`,
      [id]
    );

    if (activeOrders.length > 0) {
      return res.status(400).json({
        error: 'Cannot delete table: it has active orders',
      });
    }

    await pool.query('DELETE FROM `tables` WHERE id = ?', [id]);
    res.json({ message: 'Table deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const [existing] = await pool.query('SELECT * FROM `tables` WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Table not found' });
    }

    await pool.query('UPDATE `tables` SET status = ? WHERE id = ?', [status, id]);

    const [updatedTable] = await pool.query('SELECT * FROM `tables` WHERE id = ?', [id]);
    res.json(updatedTable[0]);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable,
  updateStatus,
};
