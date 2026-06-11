require("dotenv").config();
const path=require("path");
const express=require("express");
const app=express();


const PORT=process.env.PORT;


const userRoute=require("./routes/user");
const blogRoute=require("./routes/blog");
const mongoose=require("mongoose");
const cookieParser=require("cookie-parser");
const { checkForAuthenticationCookie } = require("./middlewares/authentication");
const Blog=require("./models/blog");

mongoose.connect(process.env.MONGO_URL)
.then(() => {
    console.log("mongodb connected");
})
.catch((err) => {
    console.error("MongoDB Error:");
    console.error(err);
});

app.use(express.urlencoded({extended:false}));
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

app.set("view engine","ejs");
app.set("views",path.resolve("./views"));

app.use("/user",userRoute);
app.use("/blog",blogRoute);

app.get("/",async(req,res)=>{
    const allBlogs=(await Blog.find({})); 
    return res.render("home",{
        user:req.user,
        blogs:allBlogs
    });
})

app.listen(PORT,()=>{
    console.log("server started at port:"+PORT);
});