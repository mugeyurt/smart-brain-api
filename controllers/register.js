const handleRegister = (req, res, db, bcrypt) => {
  const { email, name, password } = req.body;

  if (!email || !name || !password) {
    return res.status(400).json("incorrect form submission");
  }

  const hash = bcrypt.hashSync(password);

  db.transaction((trx) => {
    return trx("login")
      .insert({
        hash: hash,
        email: email,
      })
      .returning("email")
      .then((loginEmail) => {
        return trx("users").returning("*").insert({
          email: loginEmail[0].email,
          name: name,
          joined: new Date(),
        });
      })
      .then((user) => {
        return trx.commit().then(() => res.json(user[0]));
      })
      .catch((err) => {
        return trx.rollback().then(() => {
          console.log(err);
          res.status(400).json("unable to register");
        });
      });
  }).catch((err) => {
    console.log(err);
    res.status(400).json("unable to register");
  });
};

module.exports = {
  handleRegister,
};
