// const express = require('express');
// const router = express.Router();
// const certificateController = require('../controllers/certificateController');

// router.post('/claim', certificateController.claimCertificate);
// router.get('/user/:userId', certificateController.getUserCertificates);
// router.post('/generate', certificateController.generateCertificate);

// module.exports = router;


//==================================fe=ixed========================================
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/certificateController');

// ===== User =====
router.post('/claim', ctrl.claimCertificate);
router.get('/user/:userId', ctrl.getUserCertificates);
router.post('/generate', ctrl.generateCertificate);

// ===== Admin: settings (logo + organization name) =====
// TODO: add your admin-auth middleware to PUT / DELETE
router.get('/settings', ctrl.getSettings);

router.put('/settings', (req, res, next) => {
    ctrl.uploadLogo(req, res, (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });
        next();
    });
}, ctrl.updateSettings);

router.delete('/settings/logo', ctrl.deleteLogo);

module.exports = router;
const verifyAdmin = require('../middleware/authMiddleware');

router.put('/settings', verifyAdmin, (req, res, next) => {
    ctrl.uploadLogo(req, res, (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });
        next();
    });
}, ctrl.updateSettings);

router.delete('/settings/logo', verifyAdmin, ctrl.deleteLogo);

// In server.js / app.js:
//   const path = require('path');
//   app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
//   app.use('/api/certificates', require('./routes/certificateRoutes'));