const {Schema,model}=require("mongoose");
const{createHmac,randomBytes}=require("crypto");
const {createTokenForUser,validateToken}=require("../services/auth");
const userSchema=new Schema({
    fullName:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    salt:{
        type:String,
    },
    password:{
        type:String,
        required:true,
    },
    profileImageUrl:{
        type:String,
        default:"/images/download.jpg"
    },
    role:{
        type:String,
        enum:["USER","ADMIN"]
    }
},{timestamps:true});

userSchema.pre("save",function(){
    const user=this;
    if(!user.isModified("password"))return;
    const salt=randomBytes(16).toString('hex');//random key for every user
    const hashedPassword=createHmac('sha256',salt).update(user.password).digest('hex');
    this.salt=salt;
    this.password=hashedPassword;
})

userSchema.static('matchPasswordAndGenerateToken',async function(email,password){
    const user=await this.findOne({email});
    if(!user)return false;
    const salt=user.salt;
    const hashedPassword=user.password;

    const userProvidedHash=createHmac('sha256',salt).update(password).digest('hex');

    if(hashedPassword!==userProvidedHash) throw new Error('incorrect password');
    const token=createTokenForUser(user);
    return token;
});
const User=model('user',userSchema);

module.exports=User;