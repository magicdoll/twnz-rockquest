function errorHandler(err, req, res, next) {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
  });
}

module.exports = errorHandler;
