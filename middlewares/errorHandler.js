export default function (err, req, res, next) {
  console.error(err);
  const status = err.status && err.status < 500 ? err.status : 500;
  return res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error" : "Invalid request",
    response: null,
  });
}
