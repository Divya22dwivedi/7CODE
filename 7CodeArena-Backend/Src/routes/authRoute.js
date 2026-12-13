const express = require('express');
const authRouter = express.Router();
const {googleAuthRedirect, googleLogin, githubLogin, githubAuthRedirect, instagramLogin, instagramAuthRedirect, snapchatAuthRedirect, snapchatLogin, facebookLogin, facebookAuthRedirect, discordLogin, discordAuthRedirect} = require('../controllers/authController')


authRouter.get("/google/redirect", googleAuthRedirect);
authRouter.post("/google", googleLogin);


authRouter.get("/github/redirect", githubAuthRedirect);
authRouter.post("/github", githubLogin);

authRouter.get("/instagram/redirect", instagramAuthRedirect);
authRouter.post("/instagram", instagramLogin);

authRouter.get("/snapchat/redirect", snapchatAuthRedirect);
authRouter.post("/snapchat", snapchatLogin);

authRouter.get("/facebook/redirect", facebookAuthRedirect);
authRouter.post("/facebook", facebookLogin);

authRouter.get("/discord/redirect", discordAuthRedirect);
authRouter.post("/discord", discordLogin);

module.exports = authRouter;