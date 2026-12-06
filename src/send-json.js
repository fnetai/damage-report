// Answers an HTTP request with JSON. `res` is the response object of express.
export default ({ res, body, status }) => res.status(status || 200).json(body);
