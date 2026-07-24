export const errorHandler = (err, req, res, next) => {
    console.error("Unhandled Error:", err.stack || err);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  };