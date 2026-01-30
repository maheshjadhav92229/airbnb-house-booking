// Core Module
const path = require('path');

// External Module
const express = require('express');
const multer = require('multer');
const session = require('express-session');
const mongoose = require('mongoose');
const MongoDBStore =require('connect-mongodb-session')(session);
const DB_PATH = "mongodb+srv://root:root@competecoding.uy3h3zn.mongodb.net/airbnb?appName=CompeteCoding"

//Local Module
const storeRouter = require("./routes/storeRouter")
const hostRouter = require("./routes/hostRouter")
const rootDir = require("./utils/pathUtil");
const authRouter = require("./routes/authRouter");
const errorsController = require("./controllers/errors");
//const {mongoConnect} = require('./utils/databaseUtil');


const app = express();

app.set('view engine', 'ejs');
app.set('views', 'views');

const store = new MongoDBStore({
uri:DB_PATH,
collection:'sessions'
});
const randomString =(length)=>{
  const characters ='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let result ='';
 for(let i=0;i<length;i++){
  result += characters.charAt(Math.floor(Math.random()*characters.length));
 }
 return result;
}

const storage = multer.diskStorage({
  destination:(req,file,cb)=>{
    cb(null,"uploads/");
  },
  filename:(req,file,cb)=>{
    cb(null,randomString(10)+'-'+file.originalname)
  }
});

const fileFilter =(req,file,cb)=>{
  if(
    file.mimetype ==='image/png'||file.mimetype ==='image/jpg'||file.mimetype ==='image/jpeg'
  ){
    cb(null,true);
  }else{
    cb(null,false);
  }
}
const multerOptions ={
  storage,fileFilter
};

app.use(express.urlencoded());
app.use(multer(multerOptions).single('photo'));
app.use(express.static(path.join(rootDir, 'public')))
app.use('/uploads',express.static(path.join(rootDir,'uploads')));
app.use('/host/uploads',express.static(path.join(rootDir,'uploads')));
app.use('/homes/uploads',express.static(path.join(rootDir,'uploads')));

app.use(session({
  secret:"knoswlwdgeGate AI with Complete Coding",
  resave:false,
  saveUninitialized:true,
  store
}));

app.use((req, res, next) => {
  req.isLoggedIn = req.session.isLoggedIn;
  // expose auth info to views
  res.locals.isLoggedIn = req.session.isLoggedIn;
  res.locals.user = req.session.user || {};
  next();
});
app.use(storeRouter);
app.use("/host", (req,res,next)=>{
  if(req.isLoggedIn){
    next();
  }else{
  res.redirect("/login");
  }
});
app.use("/host", hostRouter);
app.use(authRouter);


app.use(errorsController.pageNotFound);

const PORT = 3000;



mongoose.connect(DB_PATH).then(()=>{
  console.log('connected to mongo');
app.listen(PORT, () => {
  console.log(`Server running on address http://localhost:${PORT}`);
});
}).catch(err=>console.log('error while connecting to mongo:',err))