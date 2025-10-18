import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './Chatbot.css';

function Chatbot({ userId }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: inputMessage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Construir el historial de conversación
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await axios.post('http://localhost:3001/api/chat', {
        message: inputMessage,
        conversationHistory: conversationHistory,
        userId: userId
      });

      if (response.data.success) {
        const assistantMessage = {
          role: 'assistant',
          content: response.data.reply
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        throw new Error(response.data.error || 'Error desconocido');
      }
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      const errorMessage = {
        role: 'assistant',
        content: 'Lo siento, hubo un error al procesar tu mensaje. Por favor, intenta de nuevo.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <>
      {/* Botón flotante para abrir el chat */}
      <button 
        className={`chatbot-toggle ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Asistente IA"
      >
        {isOpen ? '✕' : '💬'}
      </button>

      {/* Ventana del chatbot */}
      <div className={`chatbot-container ${isOpen ? 'open' : ''}`}>
        <div className="chatbot-header">
          <h5 className="mb-0">🤖 Asistente de Contactos</h5>
          <div>
            <button 
              className="btn btn-sm btn-outline-light me-2" 
              onClick={clearChat}
              title="Limpiar chat"
            >
              🗑️
            </button>
            <button 
              className="btn btn-sm btn-outline-light" 
              onClick={() => setIsOpen(false)}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="chatbot-messages">
          {messages.length === 0 && (
            <div className="welcome-message">
              <p>👋 ¡Hola! Soy tu asistente virtual.</p>
              <p>Puedo ayudarte con información sobre tus contactos:</p>
              <ul>
                <li>Buscar contactos por nombre, ciudad o teléfono</li>
                <li>Estadísticas de tus contactos</li>
                <li>Responder preguntas sobre tu lista</li>
              </ul>
              <p>¿En qué puedo ayudarte?</p>
            </div>
          )}
          
          {messages.map((msg, index) => (
            <div 
              key={index} 
              className={`message ${msg.role === 'user' ? 'user-message' : 'assistant-message'}`}
            >
              <div className="message-content">
                {msg.content}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="message assistant-message">
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="chatbot-input-form">
          <input
            type="text"
            className="form-control"
            placeholder="Escribe tu pregunta..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={isLoading || !inputMessage.trim()}
          >
            {isLoading ? '...' : '📤'}
          </button>
        </form>
      </div>
    </>
  );
}

export default Chatbot;
