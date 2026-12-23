const User = require("../models/user.js");


// Signup Form
module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};


// Signup
module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;

        const newUser = new User({
            email,
            username
        });

        const registeredUser = await User.register(newUser, password);

        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listings");
        });

    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};


// Login Form
module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};


// Login
module.exports.login = (req, res) => {
    req.flash("success", "Welcome back to Wanderlust!");

    const savedUrl = res.locals.redirectUrl;
    if (req.session) {
        delete req.session.redirectUrl;
    }

    const redirectUrl =
        savedUrl && savedUrl.startsWith("/") && !savedUrl.startsWith("//")
            ? savedUrl
            : "/listings";

    res.redirect(redirectUrl);
};


// Logout
module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        req.flash("success", "You are logged out!");
        res.redirect("/listings");
    });
};