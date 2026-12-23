
// ==================== DOTENV ====================

if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}


// ==================== IMPORTS ====================

const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const flash = require("connect-flash");

const passport = require("passport");
const localStrategy = require("passport-local");

const User = require("./models/user.js");
const ExpressError = require("./utils/ExpressError.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


// ==================== MONGODB ====================

const dbUrl = process.env.ATLASDB_URL;

main()
    .then(() => {
        console.log("connected to DB");
    })
    .catch((err) => {
        console.log(err);
    });


async function main() {
    if (!dbUrl) {
        throw new Error("ATLASDB_URL environment variable is not defined");
    }

    await mongoose.connect(dbUrl);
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

const isProduction = process.env.NODE_ENV === "production";
const sessionSecret = process.env.SECRET;

if (!sessionSecret) {
    throw new Error("SECRET environment variable is not defined");
}

app.set("trust proxy", 1);

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: sessionSecret,
    },
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.log("ERROR in MONGO SESSION STORE", err);
});

store.collectionP.catch((err) => {
    console.log("ERROR in MONGO SESSION STORE", err.message);
});

const sessionOption = {
    store,
    secret: sessionSecret,

    resave: false,

    saveUninitialized: false,

    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,

        httpOnly: true,

        secure: isProduction,

        sameSite: "lax",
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
    res.redirect("/listings");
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


// ==================== 404 HANDLER ====================

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});


// ==================== ERROR HANDLER ====================

app.use((err, req, res, next) => {
    const isExpressError = err instanceof ExpressError;
    let statusCode = err.statusCode || 500;
    let message =
        isExpressError || !isProduction
            ? err.message || "Something went wrong!"
            : "Something went wrong!";

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID format!";
    } else if (err.name === "MulterError") {
        statusCode = 400;
        if (err.code === "LIMIT_FILE_SIZE") {
            message = "File is too large. Maximum allowed size is 5 MB.";
        }
    }

    if (res.headersSent) {
        return next(err);
    }

    if (isProduction) {
        console.error(`[${statusCode}] ${message}`);
    } else {
        console.error(err);
    }

    res.locals.success = res.locals.success || [];
    res.locals.error = res.locals.error || [];
    res.locals.currUser = res.locals.currUser || req.user || null;

    res.status(statusCode).render("error.ejs", {
        err: { statusCode, message }
    });
});


// ==================== SERVER ====================

const port = process.env.PORT || 8080;

app.listen(port, () => {

    console.log(`server is listening on port ${port}`);

});
