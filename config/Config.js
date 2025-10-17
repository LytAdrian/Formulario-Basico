import dotenv from 'dotenv';
dotenv.config();

const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'tu_password',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'nombre_base_datos',
  options: {
    trustServerCertificate: true,
    encrypt: false
  }
};

export default config;