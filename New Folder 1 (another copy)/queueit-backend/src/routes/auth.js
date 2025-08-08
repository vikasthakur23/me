const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/authController');

router.post('/signup',
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  authController.signup
);

router.post('/login',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  authController.login
);

// guest creation
router.post('/guest', authController.guest);

module.exports = router;
