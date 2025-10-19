import express from 'express';
import sql from 'mssql';
import cors from 'cors';
import config from './config/Config.js';
import { OpenAI } from 'openai';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

// Obtener __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Inicializar OpenAI con HuggingFace
const openai = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: process.env.HF_TOKEN || process.env.OPENAI_API_KEY
});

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

// Endpoint para registrar un pago a un contacto
app.post('/api/pagos', async (req, res) => {
  try {
    const { contactoId, userId, monto, concepto, fecha } = req.body;
    
    if (!contactoId || !userId || !monto) {
      return res.status(400).json({ error: 'contactoId, userId y monto son requeridos' });
    }
    
    const pool = await sql.connect(config);
    await pool.request()
      .input('contactoId', sql.Int, parseInt(contactoId))
      .input('userId', sql.Int, parseInt(userId))
      .input('monto', sql.Decimal(10, 2), parseFloat(monto))
      .input('concepto', sql.VarChar, concepto || '')
      .input('fecha', sql.DateTime, fecha ? new Date(fecha) : new Date())
      .query(`
        INSERT INTO pagos (contacto_id, user_id, monto, concepto, fecha)
        VALUES (@contactoId, @userId, @monto, @concepto, @fecha)
      `);
    
    res.json({ message: 'Pago registrado exitosamente' });
  } catch (error) {
    console.error('Error al registrar pago:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para obtener pagos por contacto
app.get('/api/pagos/contacto/:contactoId', async (req, res) => {
  try {
    const { contactoId } = req.params;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('contactoId', sql.Int, parseInt(contactoId))
      .query('SELECT * FROM pagos WHERE contacto_id = @contactoId ORDER BY fecha DESC');
    res.json(result.recordset);
  } catch (error) {
    console.error('Error al obtener pagos:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para obtener todos los pagos de un usuario
app.get('/api/pagos/usuario/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT p.*, u.nombre, u.apellidos 
        FROM pagos p
        INNER JOIN usuarios u ON p.contacto_id = u.id
        WHERE p.user_id = @userId
        ORDER BY p.fecha DESC
      `);
    res.json(result.recordset);
  } catch (error) {
    console.error('Error al obtener pagos del usuario:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para obtener estadísticas de pagos por contacto (para gráfica)
app.get('/api/pagos/estadisticas/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT 
          u.nombre + ' ' + u.apellidos AS contacto,
          SUM(p.monto) AS total,
          COUNT(p.id) AS cantidad_pagos
        FROM pagos p
        INNER JOIN usuarios u ON p.contacto_id = u.id
        WHERE p.user_id = @userId
        GROUP BY u.nombre, u.apellidos
        ORDER BY total DESC
      `);
    res.json(result.recordset);
  } catch (error) {
    console.error('Error al obtener estadísticas de pagos:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para obtener código de reporte y datos del usuario
app.get('/api/reporte/codigo/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const pool = await sql.connect(config);
    
    // Obtener datos del usuario
    const userResult = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query('SELECT * FROM logins WHERE Identificacion = @userId');
    
    const usuario = userResult.recordset[0];
    
    // Generar código de reporte (SE + número autoincremental)
    // Por simplicidad, usamos timestamp + random para generar código único
    const timestamp = Date.now();
    const codigo = `SE${String(timestamp).slice(-4)}`;
    
    res.json({
      codigoReporte: codigo,
      usuario: usuario
    });
  } catch (error) {
    console.error('Error al obtener código de reporte:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para generar PDF de pagos
app.get('/api/pagos/pdf/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { nombreEmpresa, tituloDocumento } = req.query;
    
    const pool = await sql.connect(config);
    
    // Obtener pagos del usuario
    const pagosResult = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT p.*, u.nombre, u.apellidos 
        FROM pagos p
        INNER JOIN usuarios u ON p.contacto_id = u.id
        WHERE p.user_id = @userId
        ORDER BY p.fecha DESC
      `);
    
    const pagos = pagosResult.recordset;
    
    // Obtener estadísticas
    const estadisticasResult = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT 
          u.nombre + ' ' + u.apellidos AS contacto,
          SUM(p.monto) AS total,
          COUNT(p.id) AS cantidad_pagos
        FROM pagos p
        INNER JOIN usuarios u ON p.contacto_id = u.id
        WHERE p.user_id = @userId
        GROUP BY u.nombre, u.apellidos
        ORDER BY total DESC
      `);
    
    const estadisticas = estadisticasResult.recordset;
    
    // Crear documento PDF
    const doc = new PDFDocument({ margin: 50, size: 'LETTER' });
    
    // Configurar headers para descarga
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=reporte-pagos-${Date.now()}.pdf`);
    
    // Pipe del PDF a la respuesta
    doc.pipe(res);
    
    // ENCABEZADO
    // Agregar logo si existe
    const logoPath = path.join(__dirname, 'assets', 'logo.jpg');
    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, 50, 50, { width: 100 });
      doc.moveDown(3);
    }
    
    doc.fontSize(20)
       .fillColor('#2c3e50')
       .text(nombreEmpresa || 'Mi Empresa', { align: 'center' })
       .moveDown(0.5);
    
    doc.fontSize(16)
       .fillColor('#34495e')
       .text(tituloDocumento || 'Reporte de Pagos', { align: 'center' })
       .moveDown(0.3);
    
    doc.fontSize(10)
       .fillColor('#7f8c8d')
       .text(`Fecha de generación: ${new Date().toLocaleDateString('es-ES', { 
         year: 'numeric', 
         month: 'long', 
         day: 'numeric',
         hour: '2-digit',
         minute: '2-digit'
       })}`, { align: 'center' })
       .moveDown(1);
    
    // Línea separadora
    doc.strokeColor('#3498db')
       .lineWidth(2)
       .moveTo(50, doc.y)
       .lineTo(562, doc.y)
       .stroke()
       .moveDown(1);
    
    // RESUMEN GENERAL
    const totalGeneral = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    
    doc.fontSize(14)
       .fillColor('#2c3e50')
       .text('📊 Resumen General', { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(11)
       .fillColor('#34495e')
       .text(`Total de pagos registrados: ${pagos.length}`, { indent: 20 })
       .text(`Monto total acumulado: $${totalGeneral.toFixed(2)}`, { indent: 20 })
       .text(`Promedio por pago: $${(totalGeneral / pagos.length || 0).toFixed(2)}`, { indent: 20 })
       .moveDown(1.5);
    
    // ESTADÍSTICAS POR CONTACTO
    if (estadisticas.length > 0) {
      doc.fontSize(14)
         .fillColor('#2c3e50')
         .text('💰 Pagos por Contacto', { underline: true })
         .moveDown(0.5);
      
      // Tabla de estadísticas
      const tableTop = doc.y;
      const col1X = 70;
      const col2X = 350;
      const col3X = 470;
      
      // Headers de tabla
      doc.fontSize(10)
         .fillColor('#ffffff')
         .rect(50, tableTop, 512, 25)
         .fill('#3498db');
      
      doc.fillColor('#ffffff')
         .text('Contacto', col1X, tableTop + 8)
         .text('Total Pagado', col2X, tableTop + 8)
         .text('Cantidad', col3X, tableTop + 8);
      
      let yPos = tableTop + 30;
      
      estadisticas.forEach((stat, index) => {
        const bgColor = index % 2 === 0 ? '#ecf0f1' : '#ffffff';
        doc.rect(50, yPos - 5, 512, 20).fill(bgColor);
        
        doc.fillColor('#2c3e50')
           .fontSize(9)
           .text(stat.contacto, col1X, yPos)
           .text(`$${parseFloat(stat.total).toFixed(2)}`, col2X, yPos)
           .text(stat.cantidad_pagos.toString(), col3X, yPos);
        
        yPos += 20;
      });
      
      doc.moveDown(2);
    }
    
    // DETALLE DE PAGOS
    doc.addPage();
    
    doc.fontSize(14)
       .fillColor('#2c3e50')
       .text('📋 Detalle de Pagos', { underline: true })
       .moveDown(0.5);
    
    if (pagos.length === 0) {
      doc.fontSize(11)
         .fillColor('#7f8c8d')
         .text('No hay pagos registrados.', { align: 'center' });
    } else {
      pagos.forEach((pago, index) => {
        if (doc.y > 700) {
          doc.addPage();
        }
        
        const fecha = new Date(pago.fecha).toLocaleDateString('es-ES');
        
        // Caja para cada pago
        doc.rect(50, doc.y, 512, 60)
           .stroke('#bdc3c7');
        
        const boxY = doc.y + 10;
        
        doc.fontSize(11)
           .fillColor('#2c3e50')
           .font('Helvetica-Bold')
           .text(`${index + 1}. ${pago.nombre} ${pago.apellidos}`, 60, boxY);
        
        doc.font('Helvetica')
           .fontSize(10)
           .fillColor('#34495e')
           .text(`Fecha: ${fecha}`, 60, boxY + 18)
           .text(`Monto: $${parseFloat(pago.monto).toFixed(2)}`, 60, boxY + 33);
        
        if (pago.concepto) {
          doc.fillColor('#7f8c8d')
             .text(`Concepto: ${pago.concepto}`, 250, boxY + 18, { width: 300 });
        }
        
        doc.moveDown(4);
      });
    }
    
    // PIE DE PÁGINA
    const pages = doc.bufferedPageRange();
    for (let i = 0; i < pages.count; i++) {
      doc.switchToPage(i);
      
      doc.fontSize(8)
         .fillColor('#95a5a6')
         .text(
           `Página ${i + 1} de ${pages.count}`,
           50,
           doc.page.height - 50,
           { align: 'center' }
         );
    }
    
    // Finalizar PDF
    doc.end();
    
  } catch (error) {
    console.error('Error al generar PDF:', error);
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

    // Hashear la contraseña con bcrypt
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('Contraseña hasheada exitosamente');

    // Insertar nuevo usuario con contraseña hasheada
    await pool.request()
      .input('identificacion', sql.Int, parseInt(identificacion))
      .input('email', sql.VarChar, email)
      .input('password', sql.VarChar, hashedPassword)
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

// Endpoint para el chatbot con contexto de contactos del usuario
app.post('/api/chat', async (req, res) => {
  try {
    const { message, conversationHistory, userId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'El mensaje es requerido' });
    }

    if (!userId) {
      return res.status(400).json({ error: 'userId es requerido' });
    }

    // Obtener los contactos del usuario para darle contexto a la IA
    const pool = await sql.connect(config);
    const contactosResult = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query('SELECT * FROM usuarios WHERE user_id = @userId');
    
    const contactos = contactosResult.recordset;

    // Obtener los pagos del usuario con información de contactos
    const pagosResult = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT p.*, u.nombre, u.apellidos 
        FROM pagos p
        INNER JOIN usuarios u ON p.contacto_id = u.id
        WHERE p.user_id = @userId
        ORDER BY p.fecha DESC
      `);
    
    const pagos = pagosResult.recordset;

    // Obtener estadísticas de pagos
    const estadisticasResult = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT 
          u.nombre + ' ' + u.apellidos AS contacto,
          SUM(p.monto) AS total,
          COUNT(p.id) AS cantidad_pagos
        FROM pagos p
        INNER JOIN usuarios u ON p.contacto_id = u.id
        WHERE p.user_id = @userId
        GROUP BY u.nombre, u.apellidos
        ORDER BY total DESC
      `);
    
    const estadisticasPagos = estadisticasResult.recordset;

    // Crear un resumen de los contactos para el contexto
    let contextInfo = '';
    if (contactos.length > 0) {
      contextInfo = `\n\nTienes acceso a los siguientes contactos del usuario:\n`;
      contactos.forEach((contacto, index) => {
        contextInfo += `${index + 1}. ${contacto.nombre} ${contacto.apellidos} - Tel: ${contacto.telefono}, Ciudad: ${contacto.ciudad}, Dirección: ${contacto.direccion}, Género: ${contacto.genero}\n`;
      });
      contextInfo += `\nTotal de contactos: ${contactos.length}`;
    } else {
      contextInfo = `\n\nEl usuario no tiene contactos registrados aún.`;
    }

    // Agregar información de pagos al contexto
    if (pagos.length > 0) {
      const totalPagos = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
      contextInfo += `\n\n📊 INFORMACIÓN DE PAGOS:\n`;
      contextInfo += `Total de pagos registrados: ${pagos.length}\n`;
      contextInfo += `Monto total acumulado: $${totalPagos.toFixed(2)}\n\n`;
      
      contextInfo += `Últimos 5 pagos:\n`;
      pagos.slice(0, 5).forEach((pago, index) => {
        const fecha = new Date(pago.fecha).toLocaleDateString();
        contextInfo += `${index + 1}. ${pago.nombre} ${pago.apellidos} - $${parseFloat(pago.monto).toFixed(2)} - ${fecha}${pago.concepto ? ' - ' + pago.concepto : ''}\n`;
      });

      if (estadisticasPagos.length > 0) {
        contextInfo += `\nPagos por contacto (ordenados por total):\n`;
        estadisticasPagos.forEach((stat, index) => {
          contextInfo += `${index + 1}. ${stat.contacto}: $${parseFloat(stat.total).toFixed(2)} (${stat.cantidad_pagos} pagos)\n`;
        });
      }
      
      contextInfo += `\nPuedes responder preguntas sobre contactos, pagos, estadísticas, búsquedas, totales, promedios, etc.`;
    } else {
      contextInfo += `\n\nNo hay pagos registrados aún.`;
    }

    // Construir el historial de mensajes
    const messages = [
      {
        role: 'system',
        content: `Eres un asistente útil y amigable especializado en ayudar a gestionar contactos. Responde de manera clara y concisa.${contextInfo}`
      },
      ...(conversationHistory || []),
      {
        role: 'user',
        content: message
      }
    ];

    // Llamar a la API de DeepSeek
    const completion = await openai.chat.completions.create({
      model: 'deepseek-ai/DeepSeek-V3.2-Exp:novita',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    });

    const reply = completion.choices[0].message.content;

    res.json({
      success: true,
      reply: reply,
      usage: completion.usage,
      contactosCount: contactos.length
    });

  } catch (error) {
    console.error('Error en el chat:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar el mensaje',
      details: error.message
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
        .query(`
          SELECT Identificacion, Email, Passwords FROM logins 
          WHERE Identificacion = @identificacion
        `);
    } else {
      // Buscar por email (VARCHAR)
      console.log('Buscando por email (VARCHAR):', identifier);
      result = await pool.request()
        .input('email', sql.VarChar, identifier)
        .query(`
          SELECT Identificacion, Email, Passwords FROM logins 
          WHERE Email = @email
        `);
    }
    
    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    // Comparar la contraseña con bcrypt
    const user = result.recordset[0];
    const passwordMatch = await bcrypt.compare(password, user.Passwords);
    
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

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