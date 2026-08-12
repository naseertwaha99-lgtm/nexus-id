const express = require('express');
const router = express.Router();
const { getMessages, createMessage, markRead } = require('../controllers/messagesController');

router.get('/',       getMessages);
router.post('/',      createMessage);
router.patch('/:id/read', markRead);

module.exports = router;
