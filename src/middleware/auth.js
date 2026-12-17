const jwt = require('jsonwebtoken');

const adminAuth = (req, res, next) => {
  // Check if the user is an admin
  const isAuthenticated = req.headers['x-authenticated'] === 'true';
  const isAdmin = req.headers['x-admin'] === 'true';
  if (!isAuthenticated) {
    return res.status(401).send({ message: 'Unauthorized' });
  }
  if (!isAdmin) {
    return res.status(403).send({ message: 'Access denied' });
  }
  next();
};

const userAuth = (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).send({ message: 'Unauthorized' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).send("Error: " + error.message);
  }
};

module.exports = { adminAuth, userAuth };