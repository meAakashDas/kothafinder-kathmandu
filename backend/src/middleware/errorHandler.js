export default function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || "Internal server error";

  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON payload";
  } else if (err.code === "23505") {
    status = 409;
    message = "Resource already exists";
  } else if (err.code === "22P02") {
    status = 400;
    message = "Invalid input format";
  } else if (err.code === "23503") {
    status = 400;
    message = "Referenced resource does not exist";
  } else if (status >= 500 && err.name !== "AppError") {
    message = "Internal server error";
  }

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({ message });
}
