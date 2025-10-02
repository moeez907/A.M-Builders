import React, { useState, useEffect, useRef } from 'react';

// Icon components (inline SVG to avoid lucide-react dependency)
const MessageCircle = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
  </svg>
);

const Send = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
  </svg>
);

const Phone = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

const Mail = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <path d="M22 6l-10 7L2 6"/>
  </svg>
);

const User = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
  </svg>
);

const Bell = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);

const Clock = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12,6 12,12 16,14"/>
  </svg>
);

const Eye = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

interface ChatSession {
  id: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  isActive: boolean;
  startedAt: string;
  unreadCount: number;
  lastMessage?: {
    message: string;
    timestamp: string;
    sender: string;
  };
}

interface Message {
  id: string;
  sender: 'user' | 'admin';
  senderName: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

interface AdminChatProps {
  adminUser: any;
  onNewChatMessage?: (payload: { type: 'new_chat' | 'new_message'; sessionId: string; from: string; message?: string; timestamp: string; }) => void;
  onActiveSessionChange?: (sessionId: string | null) => void;
  externalActiveSessionId?: string | null; // allow parent to force open a session (e.g., via notification click)
  externalUnreadCounts?: Record<string, number>; // externally tracked unread counts
}

const AdminChat: React.FC<AdminChatProps> = ({ adminUser, onNewChatMessage, onActiveSessionChange, externalActiveSessionId, externalUnreadCounts }) => {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [pendingQueue, setPendingQueue] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const websocket = useRef<WebSocket | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const retryRef = useRef<number>(0);
  const reconnectTimerRef = useRef<any>(null);
  const pingIntervalRef = useRef<any>(null);
  const selectedSessionRef = useRef<ChatSession | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => { selectedSessionRef.current = selectedSession; }, [selectedSession]);

  // React to externalActiveSessionId changes (open that session automatically)
  useEffect(() => {
    if (externalActiveSessionId) {
      const existing = chatSessions.find(s => s.id === externalActiveSessionId);
      if (existing && (!selectedSession || selectedSession.id !== existing.id)) {
        setSelectedSession(existing);
        loadMessages(existing.id);
        if (onActiveSessionChange) onActiveSessionChange(existing.id);
        setTimeout(()=>{ inputRef.current?.focus(); }, 60);
      }
    }
  }, [externalActiveSessionId, chatSessions]);

  // Load chat sessions
  const loadChatSessions = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/chat/sessions');
      if (response.ok) {
        const sessions = await response.json();
        // Normalize sessions to expected shape with fallbacks
        const normalized = sessions.map((s: any) => ({
          id: s.id,
          userName: s.userName,
            userEmail: s.userEmail,
            userPhone: s.userPhone,
            isActive: s.isActive !== false,
            startedAt: s.createdAt || new Date().toISOString(),
            unreadCount: s.unreadCount || 0,
            lastMessage: s.lastMessage || undefined
        }));
        setChatSessions(normalized);
        const totalUnread = normalized.reduce((sum: number, session: any) => sum + (session.unreadCount || 0), 0);
        setUnreadNotifications(totalUnread);
      }
    } catch (error) {
      console.error('Failed to load chat sessions:', error);
    }
  };

  // Load messages for selected session
  const loadMessages = async (sessionId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/chat/sessions/${sessionId}/messages`);
      if (response.ok) {
        const msgs = await response.json();
        // Normalize message shape (backend simple version has timestamp, sender, senderName, message)
        const normalized = msgs.map((m: any) => ({
          id: m.id,
          sender: m.sender,
          senderName: m.senderName,
          message: m.message,
          timestamp: m.timestamp,
          isRead: true
        }));
        setMessages(normalized);
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  // Connect to admin WebSocket
  const connectWebSocket = () => {
    if (websocket.current || isConnected) {
      return;
    }
    try {
      const ws = new WebSocket(`ws://localhost:8000/api/chat/ws/admin/${adminUser?.id || 'admin1'}`);
      websocket.current = ws;
      ws.onopen = () => {
        setIsConnected(true);
        retryRef.current = 0;
        console.log('[AdminChat] WS connected');
        // start keepalive ping
        if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping', ts: Date.now() }));
          }
        }, 25000);
        // flush queued messages
        if (pendingQueue.length && selectedSession) {
          pendingQueue.forEach(msg => {
            ws.send(JSON.stringify({
              type: 'message',
              message: msg,
              chatSessionId: selectedSession.id,
              senderName: adminUser.username || 'Admin'
            }));
          });
          setPendingQueue([]);
        }
      };
      ws.onerror = (ev) => {
        console.warn('Admin WebSocket error', ev);
      };
      ws.onclose = (ev) => {
        console.warn('[AdminChat] WS closed', { code: ev.code, reason: ev.reason, wasClean: ev.wasClean });
        setIsConnected(false);
        websocket.current = null;
        if (pingIntervalRef.current) { clearInterval(pingIntervalRef.current); pingIntervalRef.current = null; }
        // exponential backoff up to 30s
        if (retryRef.current < 10) {
          const delay = Math.min(30000, 1000 * Math.pow(2, retryRef.current));
          console.log(`[AdminChat] scheduling reconnect in ${delay}ms (attempt ${retryRef.current + 1})`);
          reconnectTimerRef.current = setTimeout(() => {
            retryRef.current += 1;
            connectWebSocket();
          }, delay);
        } else {
          console.error('[AdminChat] max reconnect attempts reached');
        }
      };
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'notification') {
          setNotifications(prev => [data, ...prev]);
          if (data.notificationType === 'new_chat') {
            loadChatSessions();
            if (onNewChatMessage) {
              onNewChatMessage({
                type: 'new_chat',
                sessionId: data.chatSessionId,
                from: data.userName || 'Visitor',
                timestamp: new Date().toISOString()
              });
            }
          } else if (data.notificationType === 'new_message') {
            // update sessions list lastMessage quickly
            if (data.messageData) {
              setChatSessions(prev => prev.map(s => s.id === data.chatSessionId ? {
                ...s,
                lastMessage: {
                  message: data.messageData.message,
                  timestamp: data.messageData.timestamp,
                  sender: data.messageData.sender
                }
              } : s));
            }
            if (selectedSessionRef.current && data.chatSessionId === selectedSessionRef.current.id && data.messageData) {
              setMessages(prev => [...prev, {
                id: data.messageData.id,
                sender: data.messageData.sender,
                senderName: data.messageData.senderName,
                message: data.messageData.message,
                timestamp: data.messageData.timestamp,
                isRead: true
              }]);
            }
            // Fire notification callback only for user-origin messages not in active chat
            if (onNewChatMessage && data.messageData && (!selectedSessionRef.current || selectedSessionRef.current.id !== data.chatSessionId) && data.messageData.sender === 'user') {
              onNewChatMessage({
                type: 'new_message',
                sessionId: data.chatSessionId,
                from: data.messageData.senderName || 'Visitor',
                message: data.messageData.message,
                timestamp: data.messageData.timestamp
              });
            }
          }
        } else if (data.type === 'message') {
          if (selectedSessionRef.current && data.chatSessionId === selectedSessionRef.current.id) {
            setMessages(prev => [...prev, {
              id: data.id,
              sender: data.sender,
              senderName: data.senderName,
              message: data.message,
              timestamp: data.timestamp,
              isRead: true
            }]);
            // update last message for session
            setChatSessions(prev => prev.map(s => s.id === data.chatSessionId ? {
              ...s,
              lastMessage: { message: data.message, timestamp: data.timestamp, sender: data.sender }
            } : s));
          } else {
            // message for another session: bump lastMessage for that session (if exists)
            setChatSessions(prev => prev.map(s => s.id === data.chatSessionId ? {
              ...s,
              lastMessage: { message: data.message, timestamp: data.timestamp, sender: data.sender }
            } : s));
            if (onNewChatMessage && data.sender === 'user') {
              onNewChatMessage({
                type: 'new_message',
                sessionId: data.chatSessionId,
                from: data.senderName || 'Visitor',
                message: data.message,
                timestamp: data.timestamp
              });
            }
          }
        }
      };
    } catch (e) { console.error('Admin WS error', e); }
  };

  // Send message to user
  const sendMessage = () => {
    if (!newMessage.trim() || !selectedSession) return;
    const payload = {
      type: 'message',
      message: newMessage,
      chatSessionId: selectedSession.id,
      senderName: adminUser.username || 'Admin'
    };
    if (websocket.current && isConnected) {
      websocket.current.send(JSON.stringify(payload));
    } else {
      setPendingQueue(q => [...q, newMessage]);
    }
    const newMsg: Message = {
      id: Date.now().toString(),
      sender: 'admin',
      senderName: adminUser.username || 'Admin',
      message: newMessage,
      timestamp: new Date().toISOString(),
      isRead: true
    };
    setMessages(prev => [...prev, newMsg]);
    setNewMessage('');
  };

  // End chat session
  const endChatSession = async (sessionId: string) => {
    try {
      await fetch(`http://localhost:8000/api/chat/sessions/${sessionId}/end`, {
        method: 'POST',
      });
      
      loadChatSessions();
      if (selectedSession && selectedSession.id === sessionId) {
        setSelectedSession(null);
        setMessages([]);
        if (onActiveSessionChange) onActiveSessionChange(null);
      }
    } catch (error) {
      console.error('Failed to end chat session:', error);
    }
  };

  useEffect(() => {
    loadChatSessions();
    connectWebSocket();
    const interval = setInterval(loadChatSessions, 8000); // light polling fallback
    return () => { clearInterval(interval); websocket.current?.close(); };
  }, []);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="row">
        <div className="col-12 mb-4">
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="mb-0">
              <MessageCircle className="me-2" size={32} />
              Live Chat Management
            </h2>
            <div className="d-flex align-items-center gap-3">
              <div className="badge bg-primary fs-6">
                {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
              </div>
              {!isConnected && (
                <button type="button" onClick={connectWebSocket} className="btn btn-sm btn-outline-primary">Connect</button>
              )}
              {unreadNotifications > 0 && (
                <div className="badge bg-danger fs-6">
                  <Bell size={16} className="me-1" />
                  {unreadNotifications} New
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row" style={{ height: '70vh' }}>
        {/* Chat Sessions List */}
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-header bg-primary text-white">
              <h5 className="card-title mb-0">Active Chats ({chatSessions.length})</h5>
            </div>
            <div className="card-body p-0 overflow-auto">
              {chatSessions.length === 0 ? (
                <div className="text-center p-4 text-muted">
                  <MessageCircle size={48} className="opacity-50 mb-3" />
                  <p>No active chats</p>
                </div>
              ) : (
                chatSessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => {
                      setSelectedSession(session);
                      loadMessages(session.id);
                      if (onActiveSessionChange) onActiveSessionChange(session.id);
                      setTimeout(()=>{ inputRef.current?.focus(); }, 60);
                    }}
                    className={`border-bottom p-3 cursor-pointer ${
                      selectedSession?.id === session.id ? 'bg-light' : ''
                    } hover-bg-light`}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <div className="d-flex align-items-center gap-2">
                          <User size={20} className="text-primary" />
                          <strong>{session.userName}</strong>
                          { (externalUnreadCounts?.[session.id] || session.unreadCount) > 0 && (
                            <span className="badge bg-danger rounded-pill">
                              {externalUnreadCounts?.[session.id] ?? session.unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="small text-muted mt-1">
                          <Mail size={14} className="me-1" />
                          {session.userEmail}
                        </div>
                        <div className="small text-muted">
                          <Phone size={14} className="me-1" />
                          {session.userPhone}
                        </div>
                        {session.lastMessage && (
                          <div className="small text-muted mt-2 text-truncate">
                            <strong>{session.lastMessage.sender === 'user' ? session.userName : 'Admin'}:</strong> {session.lastMessage.message}
                          </div>
                        )}
                      </div>
                      <div className="text-end">
                        <div className="small text-muted">
                          <Clock size={12} className="me-1" />
                          {new Date(session.startedAt).toLocaleTimeString('ur-PK')}
                        </div>
                        <div className={`badge ${session.isActive ? 'bg-success' : 'bg-secondary'} mt-1`}>
                          {session.isActive ? 'Active' : 'Ended'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="col-md-8">
          <div className="card h-100">
            {selectedSession ? (
              <>
                <div className="card-header bg-secondary text-white">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="mb-0">Chat with {selectedSession.userName}</h6>
                      <small>{selectedSession.userEmail} • {selectedSession.userPhone}</small>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        onClick={() => loadMessages(selectedSession.id)}
                        className="btn btn-sm btn-outline-light"
                        title="Refresh Messages"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => endChatSession(selectedSession.id)}
                        className="btn btn-sm btn-danger"
                        title="End Chat"
                      >
                        End Chat
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="card-body d-flex flex-column p-0">
                  {/* Messages Area */}
                  <div className="flex-grow-1 overflow-auto p-3" style={{ maxHeight: 'calc(70vh - 140px)' }}>
                    {messages.length === 0 ? (
                      <div className="text-center text-muted p-4">
                        <MessageCircle size={48} className="opacity-50 mb-3" />
                        <p>No messages yet</p>
                      </div>
                    ) : (
                      <React.Fragment>
                        {messages.map((message) => (
                          <div
                            key={message.id}
                            className={`mb-3 d-flex ${
                              message.sender === 'admin' ? 'justify-content-end' : 'justify-content-start'
                            }`}
                          >
                            <div
                              className={`max-w-75 p-3 rounded ${
                                message.sender === 'admin'
                                  ? 'bg-primary text-white'
                                  : 'bg-light border'
                              }`}
                              style={{ maxWidth: '75%' }}
                            >
                              <div className="small opacity-75 mb-1">
                                {message.senderName}
                              </div>
                              <div>{message.message}</div>
                              <div className="small opacity-50 mt-1">
                                {new Date(message.timestamp).toLocaleString('ur-PK')}
                                {message.sender === 'user' && !message.isRead && (
                                  <span className="ms-1 badge bg-danger rounded-pill">New</span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </React.Fragment>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="border-top p-3">
                    <div className="d-flex gap-2">
                      <textarea
                        ref={inputRef}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Type your response..."
                        className="form-control resize-none"
                        rows={2}
                        disabled={!selectedSession}
                      ></textarea>
                      <button
                        type="button"
                        onClick={sendMessage}
                        disabled={!newMessage.trim() || !isConnected || !selectedSession}
                        className="btn btn-primary d-flex align-items-center justify-content-center"
                        style={{minWidth: '60px'}}
                      >
                        <Send size={18} />
                      </button>
                    </div>
                    {selectedSession && !selectedSession.isActive && (
                      <div className="alert alert-warning mt-2 mb-0">This chat session has ended.</div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="card-body d-flex align-items-center justify-content-center">
                <div className="text-center text-muted">
                  <MessageCircle size={64} className="opacity-50 mb-3" />
                  <h5>Select a chat to start messaging</h5>
                  <p>Choose a chat session from the left panel to view messages and respond to users.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminChat;