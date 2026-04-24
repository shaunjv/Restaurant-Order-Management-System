const express = require('express');
const router = express.Router();
const aiMenuController = require('../controllers/aiMenuController');
const { validateBody } = require('../middleware/validateRequest');

router.post('/', validateBody(['prompt']), aiMenuController.getAISuggestions);

module.exports = router;
