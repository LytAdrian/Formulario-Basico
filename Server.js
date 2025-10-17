import express from 'express';
import sql from 'mssql';
import cors from 'cors';
import config from './config/Config.js';

const app = express();
app.use(cors());
app.use(express.json());

// Endpoint para obtener usuarios filtrados por user_id
app.get('/api/usuarios/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query('SELECT * FROM usuarios WHERE user_id = @userId');
    res.json(result.recordset);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para insertar datos con user_id
app.post('/api/usuarios', async (req, res) => {
  try {
    const { nombre, apellidos, direccion, telefono, ciudad, genero, userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'userId es requerido' });
    }
    
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('nombre', sql.VarChar, nombre)
      .input('apellidos', sql.VarChar, apellidos)
      .input('direccion', sql.VarChar, direccion)
      .input('telefono', sql.VarChar, telefono)
      .input('ciudad', sql.VarChar, ciudad)
      .input('genero', sql.VarChar, genero)
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        INSERT INTO usuarios (nombre, apellidos, direccion, telefono, ciudad, genero, user_id)
        VALUES (@nombre, @apellidos, @direccion, @telefono, @ciudad, @genero, @userId)
      `);
    res.json({ message: 'Usuario creado exitosamente' });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para registrar un nuevo usuario
app.post('/api/register', async (req, res) => {
  try {
    const { identificacion, email, password } = req.body;
    
    console.log('Intento de registro:', { identificacion, email });
    
    // Validar que todos los campos estén presentes
    if (!identificacion || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    const pool = await sql.connect(config);
    console.log('Conexión a BD exitosa');
    
    // Verificar si el usuario ya existe
    const checkUser = await pool.request()
      .input('identificacion', sql.Int, parseInt(identificacion))
      .input('email', sql.VarChar, email)
      .query(`
        SELECT * FROM logins 
        WHERE Identificacion = @identificacion OR Email = @email
      `);
    
    console.log('Usuarios encontrados:', checkUser.recordset.length);
    
    if (checkUser.recordset.length > 0) {
      return res.status(400).json({ error: 'El usuario ya existe con esa identificación o email' });
    }

    // Insertar nuevo usuario
    await pool.request()
      .input('identificacion', sql.Int, parseInt(identificacion))
      .input('email', sql.VarChar, email)
      .input('password', sql.VarChar, password)
      .query(`
        INSERT INTO logins (Identificacion, Email, Passwords)
        VALUES (@identificacion, @email, @password)
      `);
    
    console.log('Usuario registrado exitosamente');
    
    res.json({ 
      message: 'Usuario registrado exitosamente',
      user: { identificacion, email }
    });
  } catch (error) {
    console.error('Error detallado en registro:', error);
    console.error('Mensaje:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ 
      error: error.message,
      details: error.originalError?.info?.message || 'Error en la base de datos'
    });
  }
});

// Endpoint para login
app.post('/api/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    
    // Validar que todos los campos estén presentes
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    const pool = await sql.connect(config);
    
    // Determinar si el identifier es un número (identificacion) o email
    // Verificar si contiene @ para identificar email
    const isEmail = identifier.includes('@');
    const isNumeric = !isEmail && /^\d+$/.test(identifier);
    
    console.log('Intento de login:', { identifier, isEmail, isNumeric });
    
    let result;
    if (isNumeric) {
      // Buscar por identificación (INT)
      console.log('Buscando por identificación (INT):', parseInt(identifier));
      result = await pool.request()
        .input('identificacion', sql.Int, parseInt(identifier))
        .input('password', sql.VarChar, password)
        .query(`
          SELECT Identificacion, Email FROM logins 
          WHERE Identificacion = @identificacion AND Passwords = @password
        `);
    } else {
      // Buscar por email (VARCHAR)
      console.log('Buscando por email (VARCHAR):', identifier);
      result = await pool.request()
        .input('email', sql.VarChar, identifier)
        .input('password', sql.VarChar, password)
        .query(`
          SELECT Identificacion, Email FROM logins 
          WHERE Email = @email AND Passwords = @password
        `);
    }
    
    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const user = result.recordset[0];
    res.json({ 
      message: 'Login exitoso',
      user: { 
        identificacion: user.Identificacion, 
        email: user.Email 
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});