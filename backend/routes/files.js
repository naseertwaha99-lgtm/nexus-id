const express = require('express');
const router = express.Router();
const { getFiles, uploadFile, deleteFile, upload } = require('../controllers/filesController');

router.get('/',           getFiles);
router.post('/',          upload.single('file'), uploadFile);
router.delete('/:id',     deleteFile);

module.exports = router;
