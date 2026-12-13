const helmet = require("helmet");

const express = require('express');
const app = express();
require('dotenv').config(); //Loads our environment variable
const main = require('./config/dbConnection')
const userRouter = require("./routes/userRoute")
const authRouter = require("./routes/authRoute")
const seoRouter = require("./routes/seoRoute")
const helpRouter = require("./routes/helpRoute") 
const superAdminRouter = require("./routes/superAdminRoute") 


const recommendRouter = require('./routes/recommendRoute');
const securityRouter = require("./routes/securityRoute")

const cookieParser = require('cookie-parser')
const redisClient = require('./config/redis')
const problemRouter = require('./routes/problemCreator');
const mcqRouter = require('./routes/mcqRoute');
const bugReportRouter = require('./routes/bugReportRoute');


const submitRouter = require('./routes/submit');
const aiRouter = require('./routes/aiChatting');
const videoRouter = require('./routes/videoCreator');
const resumeLatexRouter = require('./routes/resumeLatex'); 
const http = require('http'); // 👈 Required for Socket.io
const initializeSocket = require('./config/socket'); // 👈 Import your new config 
// 1. Create HTTP Server
const server = http.createServer(app);
const roomRouter = require('./routes/roomRoute');
const shopRouter = require('./routes/shopRoute');

const bundleRouter = require('./routes/bundleRoute');
const battleProgressRouter = require('./routes/battleProgressRoute');

const actionRouter = require('./routes/actionRoute');
const achievementRouter = require('./routes/achievementRoute');
const courseRouter = require('./routes/courseRoute');

const jobRouter = require('./routes/jobRoute');
const jobApplicationRouter = require('./routes/jobApplicationRoute');

const jobEligibilityCodeRouter = require('./routes/jobEligibilityCodeRoute');



const guildRouter = require('./routes/guildRoute');
const certifyRouter = require('./routes/certifyRoute');
 


/*
const redirectToHttps = (req,res,next)=> {
    if(req.headers['x-forwarded-proto'] !== 'https'){
        return res.redirect(['https://', req.get('Host'), req.url].join(''));
    }
    next();
};

app.use(redirectToHttps);

app.use((req,res,next) => {
    res.setHeader(
        'Content-Security-Policy',
        "frame-ancestors 'none'",
        "default-src 'self';" +
        "script-src 'self' 'nonce-randomKey' 'unsafe-inline' http://unsecure.com;"
    );
    res.removeHeader('X-Powered-By');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '1; report=<reporting-uri>');
    res.setHeader('Strict-Transport-Security', 'max-age=3153600; includeSubDomains; preload');
    next();
})

*/

//when using iframe <iframe src="" sandbox="allow-same-origin allow-scripts allow-modals"/> for more option use mdn web docs



app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],

        scriptSrc: [
          "'self'",
          "https://challenges.cloudflare.com",
          "https://accounts.google.com"
        ],

        connectSrc: [
          "'self'",
          "https://api.pwnedpasswords.com",
          "https://challenges.cloudflare.com"
        ],

        imgSrc: [
          "'self'",
          "data:"
        ],

        styleSrc: [
          "'self'",
          "'unsafe-inline'"
        ],

        frameSrc: [
          "https://challenges.cloudflare.com",
          "https://accounts.google.com"
        ],

        objectSrc: ["'none'"],
        baseUri: ["'self'"]
      }
    },

    frameguard: { action: "deny" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" }
  })
);


// Initialize Socket.io
initializeSocket(server);

const cors = require('cors')

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))


// Middleware Setup
 app.use(express.json({ limit: '50mb' }));

app.use(cookieParser());
app.use(express.urlencoded({ limit: '50mb', extended: true, parameterLimit: 50000 }));

app.use('/user',userRouter)
app.use('/auth',authRouter)

app.use('/security',securityRouter)

app.use('/problem', problemRouter);
app.use('/bug', bugReportRouter);
app.use('/mcq', mcqRouter);

app.use(
  '/bundle',
  bundleRouter
);

app.use(
  '/superadmin',
  superAdminRouter
);

app.use(
  '/battleprogress',
  battleProgressRouter
);

app.use('/submission', submitRouter);
app.use('/ai', aiRouter);
app.use("/video", videoRouter);
app.use('/api', resumeLatexRouter);
app.use('/rooms', roomRouter);
app.use('/shop', shopRouter);

app.use('/recommendations', recommendRouter);

app.use('/action', actionRouter);
app.use('/achievement', achievementRouter);
app.use('/course', courseRouter);
app.use("/help", helpRouter);

app.use('/job', jobRouter);
app.use('/job/application', jobApplicationRouter);

app.use('/jobEligibilityCode', jobEligibilityCodeRouter);




app.use('/guild', guildRouter);
app.use('/certify', certifyRouter);
app.use('/', seoRouter);


const establishConnection = async() => {

    try{

        await Promise.all([main(), redisClient.connect()]);
        console.log("Both Database connected successfully");

        server.listen(process.env.PORT, ()=>{
            console.log("Server listening at port number: " + process.env.PORT);
        }) 


    }catch(err){
        console.log("Error:"+err);
    }

}

establishConnection();