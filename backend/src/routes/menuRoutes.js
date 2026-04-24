const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { validateBody } = require('../middleware/validateRequest');

router.get('/', menuController.getAllItems);
router.get('/sales-stats', menuController.getMenuSalesStats);
router.get('/:id', menuController.getItemById);
router.post('/', validateBody(['name', 'category', 'price']), menuController.createItem);
router.put('/:id', menuController.updateItem);
router.delete('/:id', menuController.deleteItem);
router.patch('/:id/toggle', menuController.toggleAvailable);

module.exports = router;
