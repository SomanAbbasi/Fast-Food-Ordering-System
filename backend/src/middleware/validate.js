const { ZodError } = require('zod');

const formatZodError = (error) => {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
};

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    const errors = result.error instanceof ZodError
      ? formatZodError(result.error)
      : [{ field: 'body', message: 'Invalid request payload' }];

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (result.data.body) req.body = result.data.body;
  if (result.data.params) req.params = result.data.params;
  if (result.data.query) req.query = result.data.query;

  return next();
};

module.exports = { validate };
