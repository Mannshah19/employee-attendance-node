const jwt = require('jsonwebtoken');

const authentication = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access Denied, Please Login...!"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.faculty = decoded;
        req.user = decoded;

        next();
    } catch (err) {
        return res.status(401).json({
            message: "Invalid or Expired Token...!"
        });
    }
};

module.exports = authentication;
