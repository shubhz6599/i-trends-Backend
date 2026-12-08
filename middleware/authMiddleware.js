const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return next({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "Unauthorized",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    const message = err?.name === "TokenExpiredError"
      ? "Token has expired"
      : "Invalid token";
    return next({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message,
    });
  }
};

module.exports = authenticate;
