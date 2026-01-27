const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Standard Auth
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/verify-password', authController.verifyPassword);

// Biometric Auth
router.post('/biometric/check', authController.checkBiometricCredentials);
router.get('/biometric/register-options', authMiddleware, authController.registerBiometricStart);
router.post('/biometric/register', authMiddleware, authController.registerBiometricVerify);

router.post('/biometric/login-options', authController.loginBiometricStart);
router.post('/biometric/login', authController.loginBiometricVerify);

module.exports = router;
