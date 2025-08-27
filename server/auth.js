const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcrypt");
const db = require("./db");

passport.use(
  new LocalStrategy((username, password, done) => {
    db.get(
      "SELECT * FROM users WHERE username = ?",
      [username],
      (err, user) => {
        if (err) return done(err);
        if (!user) return done(null, false, { message: "User not found" });

        bcrypt.compare(password, user.passwordhash, (err, result) => {
          if (err) return done(err);
          if (result) return done(null, user);
          else return done(null, false, { message: "Wrong password" });
        });
      }
    );
  })
);

passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser((id, done) => {
  db.get("SELECT * FROM users WHERE id = ?", [id], (err, user) => {
    done(err, user);
  });
});

module.exports = passport;
