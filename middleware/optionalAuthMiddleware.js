const jwt = require('jsonwebtoken');

const optionalAuthMiddleware = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) {
        return next();
    }

    try {
        const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        // Even if token is invalid, we continue without a user
        next();
    }
};

module.exports = optionalAuthMiddleware;
