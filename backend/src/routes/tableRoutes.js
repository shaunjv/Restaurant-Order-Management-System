const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const { validateBody } = require('../middleware/validateRequest');

router.get('/', tableController.getAllTables);
router.get('/:id', tableController.getTableById);
router.post('/', validateBody(['number', 'capacity']), tableController.createTable);
router.put('/:id', tableController.updateTable);
router.delete('/:id', tableController.deleteTable);
router.patch('/:id/status', tableController.updateStatus);

module.exports = router;
