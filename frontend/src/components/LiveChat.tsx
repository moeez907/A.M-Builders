import React, { useState, useEffect, useRef } from 'react';

// Add CSS animations
const styles = document.createElement('style');
styles.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
  
  @keyframes ping {
    75%, 100% {
      transform: scale(2);
      opacity: 0;
    }
  }
`;

if (!document.head.querySelector('#live-chat-styles')) {
  styles.id = 'live-chat-styles';
  document.head.appendChild(styles);
}

// Icon components (inline SVG to avoid lucide-react dependency)
const MessageCircle = ({ size = 24, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} style={style}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
  </svg>
);

const X = ({ size = 24, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} style={style}>
    <path d="M18 6L6 18M6 6l12 12"/>
  </svg>
);

const Send = ({ size = 24, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} style={style}>
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
  </svg>
);

const User = ({ size = 24, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} style={style}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
  </svg>
);

const Mail = ({ size = 24, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} style={style}>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <path d="M22 6l-10 7L2 6"/>
  </svg>
);

const Phone = ({ size = 24, className = "", style }: { size?: number; className?: string; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} style={style}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

interface Message {
  id: string;
  sender: 'user' | 'admin';
  message: string;
  timestamp: Date;
  senderName: string;
}

interface ChatSession {
  id: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  isActive: boolean;
}

const LiveChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatSession, setChatSession] = useState<ChatSession | null>(null);
  const [showUserForm, setShowUserForm] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatEnded, setChatEnded] = useState(false);
  
  // User form fields
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const websocket = useRef<WebSocket | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // When a chat session is created, establish WebSocket connection if not already
    if (chatSession?.id && !isConnected && !websocket.current) {
      connectWebSocket(chatSession.id);
    }
  }, [chatSession?.id]);

  const connectWebSocket = (sessionId?: string) => {
    const targetId = sessionId || chatSession?.id;
    if (!targetId) return;
    try {
      // Close any existing connection first
      if (websocket.current && websocket.current.readyState === WebSocket.OPEN) {
        websocket.current.close();
      }
      websocket.current = new WebSocket(`ws://localhost:8000/api/chat/ws/chat/${targetId}`);
      websocket.current.onopen = () => {
        setIsConnected(true);
        console.log('Connected to chat server');
      };
      websocket.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'message') {
          setMessages(prev => [...prev, {
            id: data.id,
            sender: data.sender,
            message: data.message,
            timestamp: new Date(data.timestamp),
            senderName: data.senderName
          }]);
        } else if (data.type === 'typing') {
          setIsTyping(data.isTyping && data.sender === 'admin');
        } else if (data.type === 'chat_ended') {
          setChatEnded(true);
        }
      };
      websocket.current.onclose = () => {
        setIsConnected(false);
        console.log('Disconnected from chat server');
      };
      websocket.current.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to connect to chat server:', error);
    }
  };

  const startChat = async () => {
    if (!userName.trim() || !userEmail.trim() || !userPhone.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8000/api/chat/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userName,
          userEmail,
          userPhone,
        }),
      });

      if (response.ok) {
        const session = await response.json();
        setChatSession(session);
        setShowUserForm(false);
        // Connect explicitly with new session id
        connectWebSocket(session.id);
        
        // Send welcome message
        setMessages([{
          id: 'welcome',
          sender: 'admin',
          message: `Hello ${userName}! Welcome to AM Builders. How can I help you today?`,
          timestamp: new Date(),
          senderName: 'Admin Support'
        }]);
        setChatEnded(false);
      } else {
        throw new Error(`Server responded with status: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to start chat:', error);
      setError('Unable to connect to support. Please try again or contact us directly.');
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !websocket.current || !isConnected || chatEnded) return;

    const message = {
      type: 'message',
      message: newMessage,
      sender: 'user',
      senderName: userName,
      chatSessionId: chatSession?.id
    };

    websocket.current.send(JSON.stringify(message));
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const closeChat = () => {
    if (websocket.current) {
      websocket.current.close();
    }
    setIsOpen(false);
    setIsConnected(false);
    setMessages([]);
    setChatSession(null);
    setShowUserForm(true);
    setUserName('');
    setUserEmail('');
    setUserPhone('');
    setError(null);
    setIsLoading(false);
    setChatEnded(false);
  };

  return (
    <>
      {/* Beautiful Chat Button */}
      {!isOpen && (
        <div
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 999999,
            boxShadow: '0 8px 25px rgba(0, 123, 255, 0.5)',
            border: '4px solid white',
            color: 'white',
            fontSize: '32px',
            transition: 'all 0.3s ease',
            animation: 'pulse 2s infinite'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.15)';
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 123, 255, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 123, 255, 0.5)';
          }}
          title="Click to Start Live Chat"
        >
          💬
          {/* Online Indicator */}
          <div
            style={{
              position: 'absolute',
              top: '5px',
              right: '5px',
              width: '16px',
              height: '16px',
              backgroundColor: '#28a745',
              borderRadius: '50%',
              border: '3px solid white',
              animation: 'ping 2s infinite'
            }}
          ></div>
          
          {/* Chat Text */}
          <div
            style={{
              position: 'absolute',
              bottom: '-35px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: '#343a40',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '15px',
              fontSize: '12px',
              fontWeight: 'bold',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
            }}
          >
            Live Chat
          </div>
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div 
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            width: '420px',
            height: '600px',
            backgroundColor: 'white',
            borderRadius: '20px',
            boxShadow: '0 15px 50px rgba(0, 0, 0, 0.25)',
            border: '2px solid #e9ecef',
            zIndex: 999999,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: 'Arial, sans-serif'
          }}
        >
          {/* Chat Header */}
          <div 
            style={{
              background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
              color: 'white',
              padding: '20px 25px',
              borderRadius: '20px 20px 0 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: 'none'
            }}
          >
            <div>
              <h4 style={{ margin: '0 0 5px 0', fontWeight: 'bold', fontSize: '18px' }}>
                🏗️ AM Builders Live Support
              </h4>
              <div style={{ fontSize: '14px', opacity: '0.9', display: 'flex', alignItems: 'center' }}>
                <span style={{ marginRight: '8px', fontSize: '12px' }}>
                  {isConnected ? '🟢' : '🔴'}
                </span>
                {isConnected ? 'Online - Ready to Help' : 'Connecting...'}
              </div>
            </div>
            <button
              onClick={closeChat}
              style={{ 
                background: 'rgba(255, 255, 255, 0.15)',
                border: 'none',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'white',
                fontSize: '18px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)';
                e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              ✕
            </button>
          </div>

          {/* User Form */}
          {showUserForm && (
            <div 
              style={{
                flex: 1,
                padding: '30px 25px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                backgroundColor: '#f8f9fa'
              }}
            >
              <h4 
                style={{
                  textAlign: 'center',
                  color: '#343a40',
                  marginBottom: '25px',
                  fontWeight: 'bold',
                  fontSize: '20px'
                }}
              >
                Start Live Chat
              </h4>
              <p 
                style={{
                  textAlign: 'center',
                  color: '#6c757d',
                  marginBottom: '30px',
                  fontSize: '14px'
                }}
              >
                Enter your details to connect with our support team
              </p>

              {error && (
                <div 
                  style={{
                    backgroundColor: '#f8d7da',
                    color: '#721c24',
                    padding: '12px 15px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    fontSize: '14px',
                    border: '1px solid #f5c6cb',
                    position: 'relative'
                  }}
                >
                  {error}
                  <button 
                    onClick={() => setError(null)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      fontSize: '16px',
                      cursor: 'pointer',
                      color: '#721c24'
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#6c757d' }}>
                    👤
                  </div>
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '15px 15px 15px 45px',
                      border: '2px solid #e9ecef',
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      backgroundColor: 'white'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#007bff';
                      e.target.style.boxShadow = '0 0 0 3px rgba(0, 123, 255, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e9ecef';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#6c757d' }}>
                    📧
                  </div>
                  <input
                    type="email"
                    placeholder="Your Email Address"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '15px 15px 15px 45px',
                      border: '2px solid #e9ecef',
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      backgroundColor: 'white'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#007bff';
                      e.target.style.boxShadow = '0 0 0 3px rgba(0, 123, 255, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e9ecef';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#6c757d' }}>
                    📱
                  </div>
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '15px 15px 15px 45px',
                      border: '2px solid #e9ecef',
                      borderRadius: '12px',
                      fontSize: '16px',
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      backgroundColor: 'white'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#007bff';
                      e.target.style.boxShadow = '0 0 0 3px rgba(0, 123, 255, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e9ecef';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                
                <button
                  onClick={startChat}
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '15px 20px',
                    background: isLoading ? '#6c757d' : 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 6px 20px rgba(0, 123, 255, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px'
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoading) {
                      e.currentTarget.style.transform = 'translateY(-3px)';
                      e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 123, 255, 0.4)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoading) {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 123, 255, 0.3)';
                    }
                  }}
                >
                  {isLoading ? (
                    <>
                      <div 
                        style={{
                          width: '20px',
                          height: '20px',
                          border: '2px solid #ffffff',
                          borderTop: '2px solid transparent',
                          borderRadius: '50%',
                          animation: 'spin 1s linear infinite'
                        }}
                      ></div>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <span>Start Live Chat</span>
                      <span>🚀</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Chat Messages */}
          {!showUserForm && (
            <>
              <div 
                style={{ 
                  flex: 1, 
                  overflowY: 'auto', 
                  backgroundColor: '#f8f9fa',
                  padding: '20px'
                }}
              >
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`mb-3 d-flex ${
                      message.sender === 'user' ? 'justify-content-end' : 'justify-content-start'
                    }`}
                  >
                    <div
                      className={`p-3 rounded ${
                        message.sender === 'user'
                          ? 'bg-primary text-white'
                          : 'bg-white border'
                      }`}
                      style={{ maxWidth: '75%' }}
                    >
                      <div className="small opacity-75 mb-1">
                        {message.senderName}
                      </div>
                      <div>{message.message}</div>
                      <div className="small opacity-50 mt-1">
                        {message.timestamp.toLocaleTimeString('en-US')}
                      </div>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="d-flex justify-content-start mb-3">
                    <div className="bg-white border p-3 rounded">
                      <div className="d-flex">
                        <div 
                          className="bg-secondary rounded-circle me-1"
                          style={{ 
                            width: '8px', 
                            height: '8px', 
                            animation: 'bounce 1.4s infinite ease-in-out' 
                          }}
                        ></div>
                        <div 
                          className="bg-secondary rounded-circle me-1"
                          style={{ 
                            width: '8px', 
                            height: '8px', 
                            animation: 'bounce 1.4s infinite ease-in-out',
                            animationDelay: '0.16s'
                          }}
                        ></div>
                        <div 
                          className="bg-secondary rounded-circle"
                          style={{ 
                            width: '8px', 
                            height: '8px', 
                            animation: 'bounce 1.4s infinite ease-in-out',
                            animationDelay: '0.32s'
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div 
                style={{
                  padding: '20px 25px',
                  backgroundColor: 'white',
                  borderTop: '1px solid #e9ecef'
                }}
              >
                {chatEnded && (
                  <div style={{
                    background:'#fff3cd',
                    border:'1px solid #ffeeba',
                    color:'#856404',
                    padding:'10px 12px',
                    borderRadius:'8px',
                    marginBottom:'12px',
                    fontSize:'13px'
                  }}>
                    This chat session has ended by support. Start a new chat if you need more help.
                  </div>
                )}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={chatEnded ? 'Chat ended' : (isConnected ? 'Type your message here...' : 'Connecting... you can start typing')}
                    style={{
                      flex: 1,
                      resize: 'none',
                      padding: '12px 15px',
                      border: '2px solid #e9ecef',
                      borderRadius: '12px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      backgroundColor: chatEnded ? '#f1f3f5' : 'white'
                    }}
                    rows={1}
                    disabled={chatEnded}
                    onFocus={(e) => {
                      if (!chatEnded) {
                        e.target.style.borderColor = '#007bff';
                        e.target.style.boxShadow = '0 0 0 3px rgba(0, 123, 255, 0.1)';
                      }
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e9ecef';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || !isConnected || chatEnded}
                    style={{
                      background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)',
                      border: 'none',
                      borderRadius: '12px',
                      width: '50px',
                      height: '45px',
                      color: 'white',
                      cursor: (!newMessage.trim() || !isConnected || chatEnded) ? 'not-allowed' : 'pointer',
                      opacity: (!newMessage.trim() || !isConnected || chatEnded) ? 0.6 : 1,
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px'
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    📤
                  </button>
                </div>
                {chatEnded && (
                  <button
                    onClick={() => {
                      // allow starting new chat quickly with same info
                      setMessages([]);
                      setChatSession(null);
                      setShowUserForm(true);
                      setNewMessage('');
                    }}
                    style={{
                      marginTop:'12px',
                      width:'100%',
                      padding:'10px 14px',
                      background:'#17a2b8',
                      border:'none',
                      color:'white',
                      fontWeight:'bold',
                      borderRadius:'10px',
                      cursor:'pointer'
                    }}
                  >Start New Chat</button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default LiveChat;