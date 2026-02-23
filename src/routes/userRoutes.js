const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

// Demo routes
router.get('/:id', userController.getUser);
router.post('/', userController.createUser);

module.exports = router;
