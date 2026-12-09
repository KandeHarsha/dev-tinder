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
  // Check if the user is authenticated
  const isAuthenticated = req.headers['x-authenticated'] === 'true';
  if (!isAuthenticated) {
    return res.status(401).send({ message: 'Unauthorized' });
  }
  next();
};

module.exports = { adminAuth, userAuth };