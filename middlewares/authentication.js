const { validateToken } = require("../services/auth");

function checkForAuthenticationCookie(cookieName){
    return (req,res,next)=>{
        const tokenCookieValue=req.cookies[cookieName];
        if(!tokenCookieValue){
           return next();
        }
        else{
        try {
        const userPayload=validateToken(tokenCookieValue);
        req.user=userPayload;
        res.locals.user = userPayload;
        return next();
        } catch (error) {
        return next();
        }
    }

    }
}module.exports={checkForAuthenticationCookie};