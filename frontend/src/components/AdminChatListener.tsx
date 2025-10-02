import React, { useEffect, useRef } from 'react';

interface AdminChatListenerProps {
  adminId: string;
  onNewChatEvent: (payload: { type: 'new_chat' | 'new_message'; sessionId: string; from: string; message?: string; timestamp: string; }) => void;
  suppressSessionId?: string | null; // Active/open session to suppress duplicate message notifications
}

// Headless component: keeps a lightweight WebSocket to receive chat notifications globally
const AdminChatListener: React.FC<AdminChatListenerProps> = ({ adminId, onNewChatEvent, suppressSessionId }) => {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const verbose = typeof window !== 'undefined' && localStorage.getItem('chat_debug') === '1';

  const connect = () => {
    if (wsRef.current) return;
    try {
      const ws = new WebSocket(`ws://localhost:8000/api/chat/ws/admin/${adminId}`);
      wsRef.current = ws;
      ws.onopen = () => {
        reconnectAttempts.current = 0;
      };
      ws.onclose = () => {
        wsRef.current = null;
        if (reconnectAttempts.current < 5) {
          const delay = 1000 * (reconnectAttempts.current + 1);
            reconnectAttempts.current += 1;
            setTimeout(connect, delay);
        }
      };
      ws.onerror = () => {
        ws.close();
      };
      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (verbose) console.log('[ChatListener] ← event', data, 'suppressSessionId=', suppressSessionId);
          // We only care about high-level chat notifications and direct message events
          if (data.type === 'notification') {
            if (data.notificationType === 'new_chat') {
              if (verbose) console.log('[ChatListener] new_chat -> forwarding');
              onNewChatEvent({
                type: 'new_chat',
                sessionId: data.chatSessionId,
                from: data.userName || 'Visitor',
                timestamp: new Date().toISOString()
              });
            } else if (data.notificationType === 'new_message' && data.messageData) {
              if (!suppressSessionId || suppressSessionId !== data.chatSessionId) {
                if (verbose) console.log('[ChatListener] new_message (not suppressed)');
                if (data.messageData.sender === 'user') {
                  onNewChatEvent({
                    type: 'new_message',
                    sessionId: data.chatSessionId,
                    from: data.messageData.senderName || 'Visitor',
                    message: data.messageData.message,
                    timestamp: data.messageData.timestamp
                  });
                }
              } else if (verbose) {
                console.log('[ChatListener] new_message suppressed for active session', suppressSessionId);
              }
            }
          } else if (data.type === 'message') {
            // Fallback in case server emits raw message without wrapping notification
            if (data.sender === 'user' && (!suppressSessionId || suppressSessionId !== data.chatSessionId)) {
              if (verbose) console.log('[ChatListener] raw message forwarded');
              onNewChatEvent({
                type: 'new_message',
                sessionId: data.chatSessionId,
                from: data.senderName || 'Visitor',
                message: data.message,
                timestamp: data.timestamp
              });
            } else if (verbose) {
              console.log('[ChatListener] raw message suppressed for active session');
            }
          }
        } catch (err) {
          console.warn('ChatListener parse error', err);
        }
      };
    } catch (e) {
      console.error('ChatListener connection error', e);
    }
  };

  useEffect(() => {
    connect();
    return () => { wsRef.current?.close(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null; // headless
};

export default AdminChatListener;
