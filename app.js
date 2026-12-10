
// ==================== DOTENV ====================

require("dotenv").config();


// ==================== CLOUDINARY CHECK ====================

console.log("Cloudinary check:");
console.log("CLOUD_NAME:", !!process.env.CLOUD_NAME);
console.log("CLOUD_API_KEY:", !!process.env.CLOUD_API_KEY);
console.log("CLOUD_API_SECRET:", !!process.env.CLOUD_API_SECRET);


// ==================== IMPORTS ====================

const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const session = require("express-session");
const flash = require("connect-flash");

const passport = require("passport");
const localStrategy = require("passport-local");

const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


// ==================== MONGODB ====================

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
    .then(() => {
        console.log("connected to DB");
    })
    .catch((err) => {
        console.log(err);
    });


async function main() {
    await mongoose.connect(MONGO_URL);
}


// ==================== VIEW ENGINE ====================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


// ==================== MIDDLEWARE ====================

app.use(express.urlencoded({ extended: true }));

app.use(methodOverride("_method"));

app.engine("ejs", ejsMate);

app.use(express.static(path.join(__dirname, "public")));


// ==================== SESSION ====================

const sessionOption = {
    secret: "mysupersecretcode",

    resave: false,

    saveUninitialized: true,

    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,

        maxAge: 7 * 24 * 60 * 60 * 1000,

        httpOnly: true,
    },
};

app.use(session(sessionOption));


// ==================== FLASH ====================

app.use(flash());


// ==================== PASSPORT ====================

app.use(passport.initialize());

app.use(passport.session());

passport.use(
    new localStrategy(User.authenticate())
);

passport.serializeUser(
    User.serializeUser()
);

passport.deserializeUser(
    User.deserializeUser()
);


// ==================== GLOBAL VARIABLES ====================

app.use((req, res, next) => {

    res.locals.success = req.flash("success");

    res.locals.error = req.flash("error");

    res.locals.currUser = req.user;

    next();
});


// ==================== ROOT ROUTE ====================

app.get("/", (req, res) => {

    res.send("Hi, I am root");

});


// ==================== LISTING ROUTES ====================

app.use(
    "/listings",
    listingRouter
);


// ==================== REVIEW ROUTES ====================

app.use(
    "/listings/:id/reviews",
    reviewRouter
);


// ==================== USER ROUTES ====================

app.use(
    "/",
    userRouter
);


// ==================== ERROR HANDLER ====================

app.use((err, req, res, next) => {

    console.log(err);

    res.send("Something went wrong!");

});


// ==================== SERVER ====================

app.listen(8080, () => {

    console.log("server is listening on port 8080");

});
