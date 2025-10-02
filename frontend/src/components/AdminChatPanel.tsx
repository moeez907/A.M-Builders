import React, { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  sender: 'user' | 'admin';
  message: string;
  timestamp: Date;
  senderName: string;
  chatSessionId?: string;
}

interface Session {
  id: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  isActive: boolean;
  createdAt: string;
}

const AdminChatPanel: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [adminId] = useState('admin1'); // Simple admin ID
  
  const websocket = useRef<WebSocket | null>(null);

  const connectWebSocket = () => {
    try {
      websocket.current = new WebSocket(`ws://localhost:8000/api/chat/ws/admin/${adminId}`);
      
      websocket.current.onopen = () => {
        setIsConnected(true);
        console.log('Admin connected to chat server');
      };

      websocket.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'message') {
          setMessages(prev => [...prev, {
            id: data.id,
            sender: data.sender,
            message: data.message,
            timestamp: new Date(data.timestamp),
            senderName: data.senderName,
            chatSessionId: data.chatSessionId
          }]);
        } else if (data.type === 'notification' && data.notificationType === 'new_message') {
          // Add user message to chat
          if (data.messageData) {
            setMessages(prev => [...prev, {
              id: data.messageData.id,
              sender: data.messageData.sender,
              message: data.messageData.message,
              timestamp: new Date(data.messageData.timestamp),
              senderName: data.messageData.senderName,
              chatSessionId: data.messageData.chatSessionId
            }]);
          }
          
          // Update sessions list
          loadSessions();
        }
      };

      websocket.current.onclose = () => {
        setIsConnected(false);
        console.log('Admin disconnected from chat server');
      };

      websocket.current.onerror = (error) => {
        console.error('Admin WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to connect admin to chat server:', error);
    }
  };

  const loadSessions = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/chat/sessions');
      if (response.ok) {
        const sessions = await response.json();
        setActiveSessions(sessions);
      }
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !websocket.current || !isConnected || !selectedSessionId) return;

    const message = {
      type: 'message',
      message: newMessage,
      sender: 'admin',
      senderName: 'Admin Support',
      chatSessionId: selectedSessionId
    };

    websocket.current.send(JSON.stringify(message));
    
    // Add message to local state immediately
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      sender: 'admin',
      message: newMessage,
      timestamp: new Date(),
      senderName: 'Admin Support',
      chatSessionId: selectedSessionId
    }]);
    
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  useEffect(() => {
    connectWebSocket();
    loadSessions();
    
    return () => {
      if (websocket.current) {
        websocket.current.close();
      }
    };
  }, []);

  const filteredMessages = selectedSessionId 
    ? messages.filter(msg => msg.chatSessionId === selectedSessionId)
    : [];

  return (
    <div style={{ 
      position: 'fixed', 
      top: '20px', 
      left: '20px', 
      width: '600px', 
      height: '500px',
      backgroundColor: 'white',
      border: '2px solid #007bff',
      borderRadius: '10px',
      padding: '20px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
      zIndex: 1000
    }}>
      <div style={{ marginBottom: '10px' }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#007bff' }}>Admin Chat Panel</h3>
        <div style={{ marginBottom: '10px' }}>
          Status: <span style={{ color: isConnected ? 'green' : 'red' }}>
            {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', height: '400px', gap: '10px' }}>
        {/* Sessions List */}
        <div style={{ width: '200px', border: '1px solid #ddd', borderRadius: '5px', padding: '10px' }}>
          <h4 style={{ margin: '0 0 10px 0' }}>Active Sessions</h4>
          <div style={{ height: '320px', overflowY: 'auto' }}>
            {activeSessions.map(session => (
              <div 
                key={session.id}
                onClick={() => setSelectedSessionId(session.id)}
                style={{
                  padding: '8px',
                  margin: '5px 0',
                  backgroundColor: selectedSessionId === session.id ? '#e3f2fd' : '#f5f5f5',
                  border: selectedSessionId === session.id ? '2px solid #007bff' : '1px solid #ddd',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                <div style={{ fontWeight: 'bold' }}>{session.userName}</div>
                <div>{session.userEmail}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Window */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {selectedSessionId ? (
            <>
              {/* Messages */}
              <div style={{ 
                flex: 1, 
                border: '1px solid #ddd', 
                borderRadius: '5px', 
                padding: '10px',
                overflowY: 'auto',
                marginBottom: '10px'
              }}>
                {filteredMessages.map(msg => (
                  <div key={msg.id} style={{ 
                    marginBottom: '10px',
                    padding: '8px',
                    backgroundColor: msg.sender === 'admin' ? '#e3f2fd' : '#f5f5f5',
                    borderRadius: '5px',
                    borderLeft: `4px solid ${msg.sender === 'admin' ? '#007bff' : '#28a745'}`
                  }}>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {msg.senderName} - {msg.timestamp.toLocaleTimeString()}
                    </div>
                    <div style={{ marginTop: '5px' }}>{msg.message}</div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  style={{
                    flex: 1,
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '5px'
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim() || !isConnected}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div style={{ 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              border: '1px solid #ddd', 
              borderRadius: '5px',
              color: '#666'
            }}>
              Select a session to start chatting
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminChatPanel;