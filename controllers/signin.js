const handleSignin = (db, bcrypt) => (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json("incorret form submission");
  }
  db.select("email", "hash")
    .from("login")
    .where("email", "=", email)
    .then((data) => {
      if (!data.length) {
        return res.status(400).json("wrong credentials");
      }

      const isValid = bcrypt.compareSync(password, data[0].hash);

      if (!isValid) {
        return res.status(400).json("wrong credentials");
      }

      return db
        .select("*")
        .from("users")
        .where("email", "=", email)
        .then((user) => {
          if (!user.length) {
            return res.status(400).json("user not found");
          }

          res.json(user[0]);
        });
    })
    .catch((err) => {
      console.log(err);
      res.status(400).json("unable to sign in");
    });
};

module.exports = {
  handleSignin: handleSignin,
};
