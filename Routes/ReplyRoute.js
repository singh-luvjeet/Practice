const { createReply } = require("../Controllers/ReplyController");
const authMiddleware = require("../Middlewares/Auth");
const router = require("express").Router();

router.post("/:postId/:commentId/add",authMiddleware, createReply)

module.exports = router;