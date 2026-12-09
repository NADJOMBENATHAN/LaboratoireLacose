const { sign, verify } = require("jsonwebtoken");
const { accessTokenSecret, accessTokenTtl } = require("./config");

module.exports.generateAccessToken = (id, email, role) => {
  const payload = { id: id, email: email, role: role };
  const secret = accessTokenSecret;
  const option = { expiresIn: accessTokenTtl };
  return sign(payload, secret, option);
};

module.exports.decodeAccessToken = (accessToken) => {
  return verify(accessToken, accessTokenSecret);
};

module.exports.getTokenFromTokenHeader = (tokenHeader) => {
  if (!tokenHeader || typeof tokenHeader !== "string") return null;
  const parts = tokenHeader.split(" ");
  if (parts.length < 2) return null;
  return parts[1].trim() || null;
};
