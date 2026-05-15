const User = require("../models/user.js");

module.exports.renderSignup = (req, res) => {
    res.render("users/signup");
}

module.exports.signup = async (req, res, next) => {
    try {
        let { email, username, password } = req.body;

        const newUser = new User({
            email,
            username
        });

        const registeredUser = await User.register(newUser, password);

        console.log(registeredUser);

        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listings");
        });

    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/signup");
    }
}

module.exports.renderLogin = (req, res) => {
    res.render("users/login.ejs");
}

module.exports.login = async (req, res) => {
    req.flash("success", "Logged in successfully!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
}

module.exports.logout = (req, res) => {
    req.logout(function(err) {
        if (err) {
            next(err);
        }
        req.flash("success", "Logged out successfully!");
        res.redirect("/listings");
    });
}