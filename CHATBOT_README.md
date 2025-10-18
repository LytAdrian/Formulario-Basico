# 🤖 Chatbot con IA - Guía de Configuración

## ✅ Implementación Completada

Se ha integrado exitosamente un chatbot con IA en tu aplicación de gestión de contactos. El chatbot permite a los usuarios consultar información sobre sus contactos después de iniciar sesión.

## 📋 Características Implementadas

### Backend (`Server.js`)
- ✅ Endpoint `/api/chat` que procesa mensajes del usuario
- ✅ Integración con HuggingFace usando el modelo DeepSeek-V3.2
- ✅ Contexto automático con los contactos del usuario autenticado
- ✅ Historial de conversación para mantener el contexto

### Frontend
- ✅ Componente `Chatbot.jsx` con interfaz moderna y responsiva
- ✅ Botón flotante para abrir/cerrar el chat
- ✅ Diseño tipo WhatsApp/Messenger
- ✅ Indicador de escritura mientras la IA responde
- ✅ Integrado en la vista del formulario (solo visible después del login)

## 🔧 Configuración Necesaria

### 1. Obtener Token de HuggingFace

1. Ve a [HuggingFace](https://huggingface.co/)
2. Crea una cuenta o inicia sesión
3. Ve a **Settings** → **Access Tokens**
4. Crea un nuevo token con permisos de lectura
5. Copia el token generado

### 2. Configurar el archivo `.env`

Abre el archivo `.env` en la raíz del proyecto y reemplaza:

```env
HF_TOKEN=tu_huggingface_token_aqui
```

Por tu token real:

```env
HF_TOKEN=hf_xxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 3. Iniciar la aplicación

**Terminal 1 - Backend:**
```bash
cd "c:\Users\adria\Documents\Archivos Adrian\Formulario Basico"
node Server.js
```

**Terminal 2 - Frontend:**
```bash
cd "c:\Users\adria\Documents\Archivos Adrian\Formulario Basico\formulario-basico"
npm start
```

## 💬 Cómo Usar el Chatbot

1. **Inicia sesión** en la aplicación
2. Verás un **botón flotante 💬** en la esquina inferior derecha
3. Haz clic para abrir el chatbot
4. Pregunta cualquier cosa sobre tus contactos:
   - "¿Cuántos contactos tengo?"
   - "¿Quién vive en Bogotá?"
   - "Dame el teléfono de Juan"
   - "¿Cuántos contactos masculinos tengo?"
   - "Lista todos mis contactos"

## 🎯 Funcionalidades del Chatbot

El chatbot tiene acceso a **todos los contactos del usuario autenticado** y puede:

- 📊 Proporcionar estadísticas (cantidad de contactos, distribución por género, ciudades, etc.)
- 🔍 Buscar contactos específicos por nombre, ciudad o teléfono
- 📝 Listar contactos con filtros
- 💡 Responder preguntas generales sobre la información almacenada
- 🤝 Mantener una conversación natural y contextual

## 🔒 Seguridad

- ✅ El chatbot solo accede a los contactos del usuario autenticado
- ✅ Cada usuario solo puede consultar sus propios datos
- ✅ El `userId` se valida en cada petición al backend

## 🎨 Personalización

### Cambiar el modelo de IA

En `Server.js`, línea 168, puedes cambiar el modelo:

```javascript
model: 'deepseek-ai/DeepSeek-V3.2-Exp:novita',
```

Otros modelos disponibles en HuggingFace:
- `meta-llama/Llama-3.3-70B-Instruct`
- `mistralai/Mixtral-8x7B-Instruct-v0.1`
- `google/gemma-2-9b-it`

### Modificar la personalidad del chatbot

En `Server.js`, línea 157-158, edita el prompt del sistema:

```javascript
content: `Eres un asistente útil y amigable especializado en ayudar a gestionar contactos...`
```

### Cambiar los colores

Edita `Chatbot.css` para personalizar:
- Línea 8: Color del botón flotante
- Línea 47: Color del header
- Línea 111: Color de los mensajes del usuario

## 📦 Dependencias Agregadas

**Backend:**
- `openai`: ^4.77.0 (para conectar con HuggingFace)

**Frontend:**
- No se requieren dependencias adicionales (usa axios que ya estaba instalado)

## 🐛 Solución de Problemas

### Error: "HF_TOKEN no configurado"
- Verifica que hayas agregado tu token en el archivo `.env`
- Reinicia el servidor backend después de modificar `.env`

### El chatbot no responde
- Verifica que el backend esté corriendo en el puerto 3001
- Revisa la consola del navegador para ver errores
- Asegúrate de estar autenticado

### Error de CORS
- Verifica que el frontend esté corriendo en el puerto esperado
- El backend ya tiene CORS habilitado para todas las rutas

## 📝 Notas Adicionales

- El chatbot usa el modelo **DeepSeek-V3.2** que es gratuito a través de HuggingFace
- Cada consulta envía el contexto completo de los contactos del usuario
- El historial de conversación se mantiene en el frontend (se pierde al recargar)
- El límite de tokens por respuesta es 1000 (configurable en línea 172 de `Server.js`)

## 🚀 Próximas Mejoras Sugeridas

- [ ] Guardar historial de conversaciones en la base de datos
- [ ] Agregar comandos especiales (ej: /buscar, /estadisticas)
- [ ] Implementar búsqueda semántica en contactos
- [ ] Agregar soporte para adjuntar archivos
- [ ] Crear dashboard con métricas del chatbot

---

**¡Disfruta tu nuevo asistente con IA! 🎉**
