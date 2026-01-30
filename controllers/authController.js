const { check, validationResult } = require("express-validator");
const User = require('../models/user');
const bcrypt = require('bcryptjs');

exports.getLogin = (req, res, next) => {
  res.render("auth/login", {
    errors: [],
        oldInput: {
      email: '',
      password: ''
        },
    pageTitle: "Login",
    currentPage: "login",
    isLoggedIn: false,
    user:{},
  });
};

exports.getSignup = (req, res, next) => {
  res.render("auth/signup", {
    pageTitle: "Signup",
    currentPage: "Signup",
    isLoggedIn: false,
    errors: [],
    oldInput: { firstName: "", lastName: "", email: "", userType: "guest" },
    user:{},
  });
};

exports.postSignup = [
  check("firstName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("First Name must be at least 2 characters long")
    .matches(/^[A-Za-z]+$/)
    .withMessage("first name must contain only alphabates"),
  check("lastName")
    .matches(/^[A-Za-z]+$/)
    .withMessage("last name must contain only alphabates"),
  check("email")
    .isEmail()
    .withMessage("please enter a valie email address")
    .normalizeEmail(),
  check("password")
    .isLength({ min: 8 })
    .withMessage("Password hould be atleat 8 character long")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[!@#$%^&*]/)
    .withMessage("Password must contain at least one special character")
    .trim(),
  check("confirmPassword")
    .trim()
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
  check("userType")
    .notEmpty()
    .withMessage("Please select a user type")
    .isIn(["host", "guest"])
    .withMessage("inval user type"),
  check("term")
    .notEmpty()
    .withMessage("You must accept the terms and conditions")
    .custom((value, { req }) => {
      if (value !== "on") {
        throw new Error("You must accept the terms and conditions");
      }
      return true;
    }),

  (req, res, next) => {
    const { firstName, lastName, email, password, userType } = req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: errors.array(),
        oldInput: { firstName, lastName, email, password, userType },
        user:{},
      });
    }
bcrypt.hash(password, 12)
.then(hashedPassword => 
  {const user = new User({ firstName, lastName, email, password: hashedPassword, userType });
return user.save();
})
.then(() => {
  res.redirect("/login");
}).catch(err => {
  return res.status(422).render("auth/signup", {
    pageTitle: "Signup",
    currentPage: "signup",
    isLoggedIn: false,
    errors: [{msg: err.message}],
    oldInput: { firstName, lastName, email, password, userType },
    user:{},
  });
});
  }
];

exports.postLogin = async (req, res, next) => {
  const{email,password} = req.body; 
const user = await User.findOne({email});
if(!user){
  return res.status(422).render("auth/login", {
    pageTitle: "Login",
    currentPage:"login",
    isLoggedIn:false,
    errors:[{msg:"user does not exist"}],
    oldInput:{email},
    user:{},
  });
}

const isMatch = await bcrypt.compare(password,user.password);
if(!isMatch){
  return res.status(422).render("auth/login", {
    pageTitle: "Login",
    currentPage:"login",
    isLoggedIn:false,
    errors:[{msg:"incorrect password"}],
    oldInput:{email},
    user:{},
  });
}

  req.session.isLoggedIn = true;
 req.session.user = {
  _id: user._id.toString(),
  userType: user.userType
};
await req.session.save();

  res.redirect("/");
};

exports.postLogout = (req, res, next) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
};
