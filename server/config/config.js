
const path = require('path');

module.exports = {
  port: process.env.PORT || 5000,
  uploadDir: path.join(__dirname, '..', 'uploads'),
  buildDir: path.join(__dirname, '..', '..', 'build'),
  // CORS: refletir a origem da requisicao sem credenciais (evita origin:['*'] + credentials:true)
  cors: {
    origin: true,
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'my-custom-header']
  }
};
