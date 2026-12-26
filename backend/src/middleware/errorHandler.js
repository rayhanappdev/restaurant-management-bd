// Central error → JSON response mapping.
const { sendJson } = require('../utils/http');

function handleError(res, err) {
  const status = err && err.status ? err.status : 500;
  if (status >= 500) console.error(err);
  sendJson(res, status, { error: status >= 500 ? 'Internal server error' : err.message });
}
module.exports = { handleError };
