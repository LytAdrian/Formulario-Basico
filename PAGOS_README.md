# 💰 Sistema de Registro de Pagos - Guía de Implementación

## ✅ Funcionalidad Implementada

Se ha agregado un sistema completo para registrar y gestionar pagos a los contactos.

## 🗄️ Configuración de Base de Datos

### **PASO 1: Crear la tabla de pagos**

Ejecuta el script SQL en SQL Server Management Studio:

1. Abre SQL Server Management Studio
2. Conéctate a tu servidor: `LYT-ADRIAN`
3. Abre el archivo `create_pagos_table.sql`
4. Ejecuta el script (F5)

**O copia y ejecuta este código:**

```sql
USE RegistroContactos;
GO

CREATE TABLE pagos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    contacto_id INT NOT NULL,
    user_id INT NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    concepto VARCHAR(500),
    fecha DATETIME NOT NULL DEFAULT GETDATE(),
    created_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_pagos_contacto FOREIGN KEY (contacto_id) REFERENCES usuarios(id),
    CONSTRAINT FK_pagos_user FOREIGN KEY (user_id) REFERENCES logins(Identificacion)
);

CREATE INDEX idx_pagos_contacto ON pagos(contacto_id);
CREATE INDEX idx_pagos_user ON pagos(user_id);
CREATE INDEX idx_pagos_fecha ON pagos(fecha);
GO
```

### **Verificar la tabla:**

```sql
SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'pagos';
```

## 📋 Características Implementadas

### **Backend (`Server.js`)**

#### **1. Endpoint para registrar pagos**
```javascript
POST /api/pagos
Body: {
  contactoId: number,
  userId: number,
  monto: number,
  concepto: string (opcional),
  fecha: string (opcional, default: hoy)
}
```

#### **2. Endpoint para obtener pagos de un contacto**
```javascript
GET /api/pagos/contacto/:contactoId
Response: Array de pagos del contacto
```

#### **3. Endpoint para obtener todos los pagos de un usuario**
```javascript
GET /api/pagos/usuario/:userId
Response: Array de pagos con información del contacto (JOIN)
```

### **Frontend (`Form.jsx`)**

#### **Columna de Acciones**
- ✅ Nueva columna "Acciones" en la tabla de contactos
- ✅ Botón "💰 Pago" para cada contacto

#### **Modal de Pagos**
- ✅ Formulario para registrar pagos:
  - **Monto** (requerido, decimal)
  - **Fecha** (default: hoy)
  - **Concepto** (opcional, textarea)
- ✅ Validación: monto debe ser mayor a 0
- ✅ Historial de pagos del contacto
- ✅ Total acumulado de pagos

## 🎯 Cómo Usar

### **1. Registrar un Pago**

1. En la tabla de contactos, haz clic en el botón **"💰 Pago"** del contacto
2. Se abrirá un modal con:
   - Formulario para nuevo pago
   - Historial de pagos anteriores
3. Completa los datos:
   - **Monto**: Cantidad del pago (requerido)
   - **Fecha**: Fecha del pago (default: hoy)
   - **Concepto**: Descripción opcional
4. Haz clic en **"Registrar Pago"**
5. El pago se guardará y aparecerá en el historial

### **2. Ver Historial de Pagos**

- El historial se muestra automáticamente al abrir el modal
- Incluye:
  - Fecha de cada pago
  - Monto
  - Concepto
  - **Total acumulado** al final

### **3. Cerrar el Modal**

- Haz clic en el botón **"Cerrar"** o en la **X** del modal
- El formulario se limpiará automáticamente

## 📊 Estructura de Datos

### **Tabla `pagos`**

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | INT (PK) | ID autoincrementable |
| `contacto_id` | INT (FK) | ID del contacto (usuarios.id) |
| `user_id` | INT (FK) | ID del usuario (logins.Identificacion) |
| `monto` | DECIMAL(10,2) | Monto del pago |
| `concepto` | VARCHAR(500) | Descripción del pago |
| `fecha` | DATETIME | Fecha del pago |
| `created_at` | DATETIME | Fecha de creación del registro |

### **Relaciones**

```
pagos.contacto_id → usuarios.id
pagos.user_id → logins.Identificacion
```

## 🔒 Seguridad

- ✅ Cada pago está asociado al usuario autenticado
- ✅ Solo se pueden ver pagos de contactos propios
- ✅ Validación de datos en frontend y backend
- ✅ Foreign keys garantizan integridad referencial

## 💡 Ejemplos de Uso

### **Registrar un pago de $150.50**
```
Contacto: Juan Pérez
Monto: 150.50
Fecha: 2025-10-18
Concepto: Pago mensual de servicio
```

### **Ver total de pagos de un contacto**
El modal muestra automáticamente:
```
Historial de Pagos
------------------
18/10/2025 | $150.50 | Pago mensual de servicio
15/10/2025 | $200.00 | Adelanto
10/10/2025 | $100.00 | Pago inicial

Total: $450.50
```

## 🎨 Personalización

### **Cambiar el formato de moneda**

En `Form.jsx`, línea 391 y 401:
```javascript
// Cambiar de dólares a otra moneda
<td>${parseFloat(pago.monto).toFixed(2)}</td>
// Por ejemplo, para pesos:
<td>₡{parseFloat(pago.monto).toFixed(2)}</td>
```

### **Agregar más campos al pago**

1. Modifica la tabla SQL agregando columnas
2. Actualiza el endpoint POST /api/pagos en `Server.js`
3. Agrega campos al formulario en `Form.jsx`

### **Exportar pagos a Excel**

Puedes agregar un botón para exportar usando librerías como:
- `xlsx` o `exceljs` para generar archivos Excel
- `jspdf` para generar PDFs

## 🐛 Solución de Problemas

### **Error: "Invalid object name 'pagos'"**
- La tabla no existe en la base de datos
- Ejecuta el script `create_pagos_table.sql`

### **Error: "The INSERT statement conflicted with the FOREIGN KEY constraint"**
- El `contacto_id` no existe en la tabla `usuarios`
- Verifica que el contacto tenga un campo `id` válido

### **El modal no se muestra**
- Verifica que Bootstrap esté cargado en tu proyecto
- Revisa la consola del navegador para errores

### **Los pagos no se cargan**
- Verifica que el backend esté corriendo en puerto 3001
- Revisa que el `contacto.id` sea correcto
- Verifica la consola del navegador y del servidor

## 📝 Próximas Mejoras Sugeridas

- [ ] Agregar opción para editar pagos
- [ ] Agregar opción para eliminar pagos
- [ ] Filtrar pagos por rango de fechas
- [ ] Exportar historial de pagos a PDF/Excel
- [ ] Gráficos de pagos por mes/año
- [ ] Notificaciones de pagos pendientes
- [ ] Agregar categorías de pagos
- [ ] Dashboard con estadísticas de pagos

## 🚀 Integración con el Chatbot

El chatbot ahora puede responder preguntas sobre pagos si actualizas el contexto en `Server.js`:

```javascript
// En el endpoint /api/chat, agregar consulta de pagos:
const pagosResult = await pool.request()
  .input('userId', sql.Int, parseInt(userId))
  .query('SELECT * FROM pagos WHERE user_id = @userId');

// Agregar al contexto de la IA
contextInfo += `\n\nPagos registrados: ${pagosResult.recordset.length}`;
```

---

**¡Sistema de pagos implementado exitosamente! 💰✅**
