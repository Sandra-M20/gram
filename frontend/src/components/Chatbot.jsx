import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaRobot, FaTimes, FaMicrophone, FaPaperPlane, FaLanguage } from 'react-icons/fa';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import api from '../utils/api';
import './Chatbot.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('en');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const messagesEndRef = useRef(null);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Welcome message
      const welcomeMsg = language === 'ml'
        ? 'നമസ്കാരം! ഞാൻ കൊക്കോ ആണ്, നിങ്ങളുടെ ഗ്രാംകണക്ട് സഹായി. എനിക്ക് എങ്ങനെ സഹായിക്കാം?'
        : 'Hello! I am Coco, your GramConnect assistant. How can I help you today?';
      
      setMessages([{
        id: Date.now(),
        text: welcomeMsg,
        isBot: true,
        timestamp: new Date()
      }]);
    }
  }, [isOpen, language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: input,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    resetTranscript();
    setIsTyping(true);

    try {
      const response = await api.post('/chatbot/chat', {
        message: input,
        language,
        sessionId
      });

      const botMessage = {
        id: Date.now() + 1,
        text: response.data.message,
        isBot: true,
        intent: response.data.intent,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMsg = language === 'ml'
        ? 'ക്ഷമിക്കണം, എനിക്ക് ഇപ്പോൾ പ്രതികരിക്കാൻ കഴിയുന്നില്ല.'
        : 'Sorry, I am having trouble responding right now.';

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: errorMsg,
        isBot: true,
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ml' : 'en');
  };

  const startListening = () => {
    SpeechRecognition.startListening({ 
      language: language === 'ml' ? 'ml-IN' : 'en-US',
      continuous: false 
    });
  };

  return (
    <>
      {/* Chatbot Toggle Button */}
      <motion.button
        className="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={isOpen ? { rotate: 0 } : { rotate: 0 }}
      >
        {isOpen ? <FaTimes /> : <FaRobot />}
      </motion.button>

      {/* Chatbot Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="chatbot-window"
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.8 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* Header */}
            <div className="chatbot-header">
              <div className="chatbot-avatar">
                <FaRobot />
              </div>
              <div className="chatbot-info">
                <h3>Coco</h3>
                <span className="chatbot-status">
                  {language === 'ml' ? 'ഓൺലൈൻ' : 'Online'}
                </span>
              </div>
              <button 
                className="language-toggle" 
                onClick={toggleLanguage}
                title={language === 'ml' ? 'Switch to English' : 'മലയാളത്തിലേക്ക് മാറുക'}
              >
                <FaLanguage />
                <span>{language === 'ml' ? 'EN' : 'മല'}</span>
              </button>
            </div>

            {/* Messages */}
            <div className="chatbot-messages">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  className={`message ${msg.isBot ? 'bot' : 'user'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {msg.isBot && (
                    <div className="message-avatar">
                      <FaRobot />
                    </div>
                  )}
                  <div className="message-content">
                    <p>{msg.text}</p>
                    <span className="message-time">
                      {msg.timestamp.toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  className="message bot typing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="message-avatar">
                    <FaRobot />
                  </div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="chatbot-input">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={language === 'ml' ? 'ഒരു സന്ദേശം ടൈപ്പ് ചെയ്യുക...' : 'Type a message...'}
                rows="1"
              />
              {browserSupportsSpeechRecognition && (
                <button
                  className={`voice-btn ${listening ? 'listening' : ''}`}
                  onClick={listening ? SpeechRecognition.stopListening : startListening}
                  title={language === 'ml' ? 'വോയ്സ് ഇൻപുട്ട്' : 'Voice input'}
                >
                  <FaMicrophone />
                </button>
              )}
              <button
                className="send-btn"
                onClick={handleSend}
                disabled={!input.trim()}
              >
                <FaPaperPlane />
              </button>
            </div>

            {/* Quick Actions */}
            <div className="chatbot-quick-actions">
              <button onClick={() => setInput(language === 'ml' ? 'സർട്ടിഫിക്കറ്റ് എങ്ങനെ അപേക്ഷിക്കാം?' : 'How to apply for certificate?')}>
                {language === 'ml' ? '📄 സർട്ടിഫിക്കറ്റ്' : '📄 Certificate'}
              </button>
              <button onClick={() => setInput(language === 'ml' ? 'ജോലികൾ കാണിക്കുക' : 'Show me jobs')}>
                {language === 'ml' ? '💼 ജോലികൾ' : '💼 Jobs'}
              </button>
              <button onClick={() => setInput(language === 'ml' ? 'പരാതി രജിസ്റ്റർ ചെയ്യുക' : 'File a complaint')}>
                {language === 'ml' ? '📢 പരാതി' : '📢 Complaint'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
