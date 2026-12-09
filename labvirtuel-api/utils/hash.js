const { hash, genSalt, compare } = require("bcrypt");
const { saltRounds } = require("./config");

module.exports.hashpassword = async (password) => {
  const salt = await genSalt(saltRounds);
  const hashedPassword = await hash(password, salt);
  return hashedPassword;
};

module.exports.comparePassword = async (password, hashedPassword) => {
  return await compare(password, hashedPassword);
};
