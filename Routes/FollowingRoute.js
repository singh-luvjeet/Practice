const { follow, unfollow } = require("../Controllers/FollowingController");
const authMiddleware = require("../Middlewares/Auth");
const router = require("express").Router();

router.post("/:id/follow", authMiddleware, follow)
router.delete("/:id/unfollow", authMiddleware, unfollow)

module.exports = router;