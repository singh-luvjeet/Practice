const { Signup, Login, Logout, changePassword, currentUser, forgetPassword, resetPassword, follow, unfollow } = require("../Controllers/AuthController");
const authMiddleware = require("../Middlewares/Auth");
const router = require("express").Router();

router.post("/signup", Signup);
router.post('/login', Login)
router.post('/logout', Logout);
router.post('/forget-password', forgetPassword);
router.post('/reset-password', resetPassword);
router.post('/change-password', authMiddleware, changePassword);
router.get('/current-user', authMiddleware, currentUser)

module.exports = router;