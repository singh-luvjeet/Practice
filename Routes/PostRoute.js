const { createPost, viewUserPost, viewAllPostsForUser } = require("../Controllers/PostController");
const authMiddleware = require("../Middlewares/Auth");
const router = require("express").Router();

router.post('/', authMiddleware, createPost);
router.get('/view-all',authMiddleware, viewAllPostsForUser)
router.get('/:id', viewUserPost)


module.exports = router;