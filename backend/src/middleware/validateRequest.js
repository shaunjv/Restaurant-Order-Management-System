/**
 * Middleware factory that validates required fields are present in req.body.
 * @param {string[]} requiredFields - Array of field names that must exist.
 */
const validateBody = (requiredFields) => (req, res, next) => {
  const missing = requiredFields.filter(
    (field) => req.body[field] === undefined || req.body[field] === null || req.body[field] === ''
  );

  if (missing.length > 0) {
    return res.status(400).json({
      error: `Missing required fields: ${missing.join(', ')}`,
    });
  }

  next();
};

module.exports = { validateBody };
