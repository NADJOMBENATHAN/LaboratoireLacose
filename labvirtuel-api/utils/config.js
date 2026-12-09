const accessTokenSecret = process.env.JWT_SECRET?.trim();
const accessTokenTtl = process.env.JWT_TTL;
const saltRounds = Number(process.env.SALT_ROUNDS);

module.exports = {
  accessTokenSecret,
  accessTokenTtl,
  saltRounds,
};
