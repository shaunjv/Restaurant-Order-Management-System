const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { validateBody } = require('../middleware/validateRequest');

router.get('/', orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);
router.post('/', validateBody(['table_id', 'items']), orderController.createOrder);
router.patch('/:id/status', orderController.updateOrderStatus);
router.delete('/:id', orderController.deleteOrder);

module.exports = router;
