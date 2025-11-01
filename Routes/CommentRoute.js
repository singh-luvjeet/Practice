const { createComment } = require("../Controllers/CommentController");
const authMiddleware = require("../Middlewares/Auth");
const router = require("express").Router();

router.post("/:postId/add",authMiddleware, createComment)

module.exports = router;