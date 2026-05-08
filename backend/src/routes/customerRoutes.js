const router  = require('express').Router();
const ctrl    = require('../controllers/customerController');
const auth    = require('../middleware/auth');
const multer  = require('multer');
const upload  = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(auth);

router.get('/',              ctrl.list);
router.post('/',             ctrl.create);
router.post('/bulk-import',  ctrl.bulkImport);
router.post('/upload-csv',   upload.single('file'), ctrl.uploadCSV);
router.get('/:id',           ctrl.get);

module.exports = router;
