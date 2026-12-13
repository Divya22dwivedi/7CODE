const express = require('express');
const userRouter = express.Router();
const {getUserStats, createSession, checkUsername, getExploreStats, checkEmail, sendEmailVerification, verifyEmail, watchAdReward, claimHourlyBonus, googleLogin,updateProfile, updateAvatar, deleteAvatar, signup,login, logout, forgotPassword, resetPassword, adminRegister, deleteProfile, updateUserRole, adminDeleteUser} = require('../controllers/userController')
const userMiddleware = require('../middlewares/userMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const ipReputation = require('../middlewares/adminMiddleware');
 
const {
  signupRateLimit,
  googleAuthRateLimit,
  usernameAvailabilityRateLimit,
  emailAvailabilityRateLimit,
  loginRateLimit,
  apiRateLimit
} = require("../middlewares/rateLimiter");

userRouter.get("/check-username", usernameAvailabilityRateLimit, checkUsername);
userRouter.get("/check-email", emailAvailabilityRateLimit, checkEmail);

userRouter.get("/explore/stats", getExploreStats);

userRouter.post(
  "/email/send-verification",
  userMiddleware,
  sendEmailVerification
);

userRouter.get(
  "/email/verify/:token",
  verifyEmail
);
 
userRouter.post('/google', googleAuthRateLimit, googleLogin)


userRouter.post('/session/create', userMiddleware, createSession)


userRouter.get('/stats',userMiddleware, getUserStats);
userRouter.post('/claimbonus',userMiddleware, claimHourlyBonus);
userRouter.post('/watchadreward',userMiddleware, watchAdReward);



userRouter.post('/signup', signupRateLimit, signup);
userRouter.post('/login',loginRateLimit, login);
userRouter.post('/logout',userMiddleware, logout);
userRouter.post('/password/forgot', forgotPassword)
userRouter.post('/password/reset/:token', resetPassword) 

userRouter.post('/admin/register', adminMiddleware, adminRegister);
userRouter.patch('/admin/update/user/role/:id', adminMiddleware, updateUserRole);
userRouter.delete('/admin/delete/user/:id', adminMiddleware, adminDeleteUser);

userRouter.put('/update-avatar',userMiddleware, updateAvatar);
userRouter.delete('/delete-avatar',userMiddleware, deleteAvatar);
userRouter.put('/profile/update',userMiddleware, updateProfile);

userRouter.delete('/profile/delete',userMiddleware, deleteProfile);

userRouter.get('/check', userMiddleware, (req, res) => {
  const reply = {
    _id: req.result._id,
    username: req.result.username,
    emailId: req.result.emailId,
    role: req.result.role, 
    avatar: req.result.avatar
  };
  res.status(200).json({
    user: reply,
    message: "Valid User"
  });
});


module.exports = userRouter;