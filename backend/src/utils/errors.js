// Typed application error carrying an HTTP status code.
class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const badRequest = (m) => new AppError(400, m);
const unauthorized = (m = 'Login required') => new AppError(401, m);
const forbidden = (m = 'Admin access required') => new AppError(403, m);
const notFound = (m = 'Not found') => new AppError(404, m);
const conflict = (m) => new AppError(409, m);
module.exports = { AppError, badRequest, unauthorized, forbidden, notFound, conflict };
