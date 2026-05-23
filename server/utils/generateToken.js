const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkeyforsecuredshopnowmernapp2026', {
    expiresIn: '7d' // Token valid for 7 days
  });
};

module.exports = generateToken;
