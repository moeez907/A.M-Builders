# Live Chat WebSocket and API Implementation (Simplified)
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from typing import Dict, List
import json
import uuid
from datetime import datetime
from pydantic import BaseModel

router = APIRouter(prefix="/api/chat", tags=["Live Chat"])

# WebSocket connection manager
class ChatConnectionManager:
    def __init__(self):
        # Store active user connections: {session_id: [websockets]}
        self.active_connections: Dict[str, List[WebSocket]] = {}
        # Allow MULTIPLE admin sockets per admin id: {admin_id: [websockets]}
        self.admin_connections: Dict[str, List[WebSocket]] = {}
        self.sessions: Dict[str, dict] = {}
        self.messages: Dict[str, List[dict]] = {}

    async def connect_user(self, websocket: WebSocket, session_id: str):
        await websocket.accept()
        if session_id not in self.active_connections:
            self.active_connections[session_id] = []
        self.active_connections[session_id].append(websocket)
        print(f"User connected to session: {session_id}")

    async def connect_admin(self, websocket: WebSocket, admin_id: str):
        await websocket.accept()
        self.admin_connections.setdefault(admin_id, []).append(websocket)
        print(f"Admin connected: {admin_id} (total sockets={len(self.admin_connections[admin_id])})")

    def disconnect_user(self, websocket: WebSocket, session_id: str):
        if session_id in self.active_connections:
            if websocket in self.active_connections[session_id]:
                self.active_connections[session_id].remove(websocket)
            if not self.active_connections[session_id]:
                del self.active_connections[session_id]
        print(f"User disconnected from session: {session_id}")

    def disconnect_admin(self, admin_id: str, websocket: WebSocket = None):
        if admin_id in self.admin_connections:
            if websocket:
                if websocket in self.admin_connections[admin_id]:
                    self.admin_connections[admin_id].remove(websocket)
            # purge empty list
            if not self.admin_connections[admin_id]:
                del self.admin_connections[admin_id]
        print(f"Admin disconnected: {admin_id} (remaining={(len(self.admin_connections.get(admin_id, [])))})")

    async def send_to_session(self, session_id: str, message: dict):
        if session_id in self.active_connections:
            for connection in self.active_connections[session_id]:
                try:
                    await connection.send_text(json.dumps(message))
                except:
                    # Remove broken connections
                    self.active_connections[session_id].remove(connection)

    async def send_to_admin(self, admin_id: str, message: dict):
        if admin_id in self.admin_connections:
            dead = []
            for ws in self.admin_connections[admin_id]:
                try:
                    await ws.send_text(json.dumps(message))
                except Exception as e:
                    print(f"Send to admin {admin_id} socket failed: {e}")
                    dead.append(ws)
            # cleanup dead sockets
            for d in dead:
                if d in self.admin_connections.get(admin_id, []):
                    self.admin_connections[admin_id].remove(d)
            if admin_id in self.admin_connections and not self.admin_connections[admin_id]:
                del self.admin_connections[admin_id]

    async def broadcast_to_admins(self, message: dict):
        total_targets = sum(len(v) for v in self.admin_connections.values())
        print(f"Broadcasting to admins (sockets={total_targets}) -> {message.get('notificationType') or message.get('type')}")
        for admin_id, connections in list(self.admin_connections.items()):
            dead = []
            for ws in list(connections):
                try:
                    await ws.send_text(json.dumps(message))
                except Exception as e:
                    print(f"Broadcast to admin {admin_id} socket failed: {e}")
                    dead.append(ws)
            for d in dead:
                if d in self.admin_connections.get(admin_id, []):
                    self.admin_connections[admin_id].remove(d)
            if admin_id in self.admin_connections and not self.admin_connections[admin_id]:
                del self.admin_connections[admin_id]

# Global connection manager
chat_manager = ChatConnectionManager()

class StartChatRequest(BaseModel):
    userName: str
    userEmail: str
    userPhone: str

@router.get("/test")
async def test_chat_router():
    """Test endpoint to verify chat router is working"""
    return {
        "message": "Chat router is working!",
        "activeSessions": len(chat_manager.sessions),
        "activeConnections": len(chat_manager.active_connections),
        "adminConnections": len(chat_manager.admin_connections)
    }

@router.post("/start")
async def start_chat_session(request: StartChatRequest):
    """Start a new chat session"""
    try:
        # Generate unique session ID
        session_id = str(uuid.uuid4())
        
        # Store session info
        chat_manager.sessions[session_id] = {
            "id": session_id,
            "userName": request.userName,
            "userEmail": request.userEmail,
            "userPhone": request.userPhone,
            "isActive": True,
            "createdAt": datetime.now().isoformat()
        }
        chat_manager.messages[session_id] = []  # init empty message list
        # Notify admins about new chat
        await chat_manager.broadcast_to_admins({
            "type": "notification",
            "notificationType": "new_chat",
            "chatSessionId": session_id,
            "message": f"New chat started by {request.userName}",
            "sessionInfo": chat_manager.sessions[session_id]
        })
        return {
            "id": session_id,
            "userName": request.userName,
            "userEmail": request.userEmail,
            "userPhone": request.userPhone,
            "isActive": True,
            "message": "Chat session created successfully!"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start chat: {str(e)}")

@router.websocket("/ws/chat/{session_id}")
async def websocket_chat_user(websocket: WebSocket, session_id: str):
    """WebSocket endpoint for users"""
    await chat_manager.connect_user(websocket, session_id)
    
    try:
        while True:
            # Receive message from user
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            if message_data.get("type") == "message":
                # Create message with ID and timestamp
                message_id = str(uuid.uuid4())
                timestamp = datetime.now().isoformat()
                
                # Prepare message for broadcast
                broadcast_message = {
                    "type": "message",
                    "id": message_id,
                    "sender": message_data["sender"],
                    "senderName": message_data["senderName"],
                    "message": message_data["message"],
                    "timestamp": timestamp,
                    "chatSessionId": session_id
                }
                # Store message
                chat_manager.messages.setdefault(session_id, []).append(broadcast_message)
                
                # Send to all users in this session
                await chat_manager.send_to_session(session_id, broadcast_message)
                
                # Get session info for admin notification
                session_info = chat_manager.sessions.get(session_id, {})
                user_name = session_info.get("userName", "Unknown User")
                
                # Notify all admins
                await chat_manager.broadcast_to_admins({
                    "type": "notification",
                    "notificationType": "new_message",
                    "message": f"New message from {user_name}",
                    "chatSessionId": session_id,
                    "messageData": broadcast_message,
                    "sessionInfo": session_info
                })
                
    except WebSocketDisconnect:
        chat_manager.disconnect_user(websocket, session_id)
    except Exception as e:
        print(f"WebSocket error: {e}")
        chat_manager.disconnect_user(websocket, session_id)

@router.websocket("/ws/admin/{admin_id}")
async def websocket_chat_admin(websocket: WebSocket, admin_id: str):
    """WebSocket endpoint for admins"""
    await chat_manager.connect_admin(websocket, admin_id)
    
    try:
        while True:
            # Receive message from admin
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            if message_data.get("type") == "message":
                # Handle admin sending message to user
                session_id = message_data.get("chatSessionId")
                if session_id:
                    message_id = str(uuid.uuid4())
                    timestamp = datetime.now().isoformat()
                    
                    # Send message to user session
                    await chat_manager.send_to_session(session_id, {
                        "type": "message",
                        "id": message_id,
                        "sender": "admin",
                        "senderName": message_data.get("senderName", "Admin Support"),
                        "message": message_data["message"],
                        "timestamp": timestamp,
                        "chatSessionId": session_id
                    })
                    # Store admin message
                    chat_manager.messages.setdefault(session_id, []).append({
                        "type": "message",
                        "id": message_id,
                        "sender": "admin",
                        "senderName": message_data.get("senderName", "Admin Support"),
                        "message": message_data["message"],
                        "timestamp": timestamp,
                        "chatSessionId": session_id
                    })
                    
    except WebSocketDisconnect:
        chat_manager.disconnect_admin(admin_id, websocket)
    except Exception as e:
        print(f"Admin WebSocket error: {e}")
        chat_manager.disconnect_admin(admin_id, websocket)

@router.get("/sessions")
async def get_active_sessions():
    """Get all sessions (even if user disconnected) with basic last message/unread info"""
    result = []
    for session_id, session_data in chat_manager.sessions.items():
        msgs = chat_manager.messages.get(session_id, [])
        last_msg = msgs[-1] if msgs else None
        # Unread logic simplified: count user messages after last admin message (placeholder 0 for now)
        unread_count = 0
        result.append({
            **session_data,
            "unreadCount": unread_count,
            "lastMessage": {
                "message": last_msg["message"],
                "timestamp": last_msg["timestamp"],
                "sender": last_msg["sender"]
            } if last_msg else None
        })
    return result

@router.get("/sessions/{session_id}/messages")
async def get_session_messages(session_id: str):
    if session_id not in chat_manager.sessions:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return chat_manager.messages.get(session_id, [])

@router.post("/sessions/{session_id}/end")
async def end_session(session_id: str):
    if session_id not in chat_manager.sessions:
        raise HTTPException(status_code=404, detail="Chat session not found")
    chat_manager.sessions[session_id]["isActive"] = False
    await chat_manager.broadcast_to_admins({
        "type": "notification",
        "notificationType": "session_ended",
        "chatSessionId": session_id,
        "message": f"Chat session ended"
    })
    await chat_manager.send_to_session(session_id, {
        "type": "chat_ended",
        "message": "Chat has been closed by admin. Thank you!"
    })
    return {"message": "Session ended"}