const isAdmin = (req, res, next) => {
    if (req.user && req.user.isAdmin) {
      next();
    } else {
      return next({
        statusCode: 403,
        code: "FORBIDDEN",
        message: "Access denied. Admin only.",
      });
    }
  };
  

  module.exports = isAdmin;