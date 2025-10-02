# Live Chat WebSocket and API Implementation
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import desc
from typing import List, Dict
import json
import uuid
from datetime import datetime
import asyncio

from database import get_db
from chat_models import ChatSession, ChatMessage, ChatNotification
# from models import User  # User model not defined yet
# from auth import get_current_user  # Auth dependency temporary disabled

router = APIRouter(prefix="/api/chat", tags=["Live Chat"])

@router.get("/test")
async def test_chat_router():
    """Test endpoint to verify chat router is working"""
    return {"message": "Chat router is working!"}

# WebSocket connection manager
class ChatConnectionManager:
    def __init__(self):
        # Store active connections: {session_id: [websockets]}
        self.active_connections: Dict[str, List[WebSocket]] = {}
        # Store admin connections: {admin_id: websocket}
        self.admin_connections: Dict[int, WebSocket] = {}

    async def connect_user(self, websocket: WebSocket, session_id: str):
        await websocket.accept()
        if session_id not in self.active_connections:
            self.active_connections[session_id] = []
        self.active_connections[session_id].append(websocket)

    async def connect_admin(self, websocket: WebSocket, admin_id: int):
        await websocket.accept()
        self.admin_connections[admin_id] = websocket

    def disconnect_user(self, websocket: WebSocket, session_id: str):
        if session_id in self.active_connections:
            self.active_connections[session_id].remove(websocket)
            if not self.active_connections[session_id]:
                del self.active_connections[session_id]

    def disconnect_admin(self, admin_id: int):
        if admin_id in self.admin_connections:
            del self.admin_connections[admin_id]

    async def send_to_session(self, session_id: str, message: dict):
        if session_id in self.active_connections:
            for connection in self.active_connections[session_id]:
                try:
                    await connection.send_text(json.dumps(message))
                except:
                    # Remove broken connections
                    self.active_connections[session_id].remove(connection)

    async def send_to_admin(self, admin_id: int, message: dict):
        if admin_id in self.admin_connections:
            try:
                await self.admin_connections[admin_id].send_text(json.dumps(message))
            except:
                del self.admin_connections[admin_id]

    async def broadcast_to_admins(self, message: dict):
        for admin_id, connection in self.admin_connections.items():
            try:
                await connection.send_text(json.dumps(message))
            except:
                del self.admin_connections[admin_id]

# Global connection manager
chat_manager = ChatConnectionManager()

# Pydantic models for requests
from pydantic import BaseModel

class StartChatRequest(BaseModel):
    userName: str
    userEmail: str
    userPhone: str

class SendMessageRequest(BaseModel):
    message: str
    chatSessionId: str

# API Endpoints
@router.post("/start")
async def start_chat_session(request: StartChatRequest):
    """Start a new chat session - Simplified version"""
    try:
        # Generate unique session ID
        session_id = str(uuid.uuid4())
        
        return {
            "id": session_id,
            "userName": request.userName,
            "userEmail": request.userEmail,
            "userPhone": request.userPhone,
            "isActive": True
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start chat: {str(e)}")

# @router.get("/sessions")
# async def get_chat_sessions(
#     # current_user: User = Depends(get_current_user),  # Temporarily disabled
#     db: AsyncSession = Depends(get_db)
# ):
#     """Get all chat sessions for admin"""
#     if not current_user.is_admin:
#         raise HTTPException(status_code=403, detail="Admin access required")
    
    sessions = db.query(ChatSession).order_by(desc(ChatSession.started_at)).all()
    
    result = []
    for session in sessions:
        # Get unread messages count
        unread_count = db.query(ChatMessage).filter(
            ChatMessage.chat_session_id == session.id,
            ChatMessage.sender == "user",
            ChatMessage.is_read == False
        ).count()
        
        # Get last message
        last_message = db.query(ChatMessage).filter(
            ChatMessage.chat_session_id == session.id
        ).order_by(desc(ChatMessage.timestamp)).first()
        
        result.append({
            "id": session.session_id,
            "userName": session.user_name,
            "userEmail": session.user_email,
            "userPhone": session.user_phone,
            "isActive": session.is_active,
            "startedAt": session.started_at.isoformat(),
            "unreadCount": unread_count,
            "lastMessage": {
                "message": last_message.message if last_message else "",
                "timestamp": last_message.timestamp.isoformat() if last_message else "",
                "sender": last_message.sender if last_message else ""
            } if last_message else None
        })
    
    return result

@router.get("/sessions/{session_id}/messages")
async def get_chat_messages(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get messages for a specific chat session"""
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get chat session
    session = db.query(ChatSession).filter(ChatSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    
    # Get messages
    messages = db.query(ChatMessage).filter(
        ChatMessage.chat_session_id == session.id
    ).order_by(ChatMessage.timestamp).all()
    
    # Mark admin messages as read
    db.query(ChatMessage).filter(
        ChatMessage.chat_session_id == session.id,
        ChatMessage.sender == "user",
        ChatMessage.is_read == False
    ).update({"is_read": True})
    db.commit()
    
    result = []
    for msg in messages:
        result.append({
            "id": str(msg.id),
            "sender": msg.sender,
            "senderName": msg.sender_name,
            "message": msg.message,
            "timestamp": msg.timestamp.isoformat(),
            "isRead": msg.is_read
        })
    
    return result

# WebSocket endpoints
# @router.websocket("/ws/chat/{session_id}")
# async def websocket_chat_user(websocket: WebSocket, session_id: str, db: AsyncSession = Depends(get_db)):
    """WebSocket endpoint for users"""
    await chat_manager.connect_user(websocket, session_id)
    
    try:
        while True:
            # Receive message from user
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            if message_data.get("type") == "message":
                # Get chat session from database
                session = db.query(ChatSession).filter(ChatSession.session_id == session_id).first()
                if not session:
                    await websocket.send_text(json.dumps({"error": "Chat session not found"}))
                    continue
                
                # Save message to database
                chat_message = ChatMessage(
                    chat_session_id=session.id,
                    sender=message_data["sender"],
                    sender_name=message_data["senderName"],
                    message=message_data["message"],
                    is_read=False
                )
                
                db.add(chat_message)
                db.commit()
                db.refresh(chat_message)
                
                # Prepare message for broadcast
                broadcast_message = {
                    "type": "message",
                    "id": str(chat_message.id),
                    "sender": chat_message.sender,
                    "senderName": chat_message.sender_name,
                    "message": chat_message.message,
                    "timestamp": chat_message.timestamp.isoformat(),
                    "chatSessionId": session_id
                }
                
                # Send to all users in this session
                await chat_manager.send_to_session(session_id, broadcast_message)
                
                # Notify all admins
                await chat_manager.broadcast_to_admins({
                    "type": "notification",
                    "notificationType": "new_message",
                    "message": f"New message from {session.user_name}",
                    "chatSessionId": session_id,
                    "messageData": broadcast_message
                })
                
                # Create notification in database
                notification = ChatNotification(
                    chat_session_id=session.id,
                    message=f"New message from {session.user_name}: {message_data['message'][:50]}...",
                    notification_type="new_message",
                    is_read=False
                )
                db.add(notification)
                db.commit()
                
    except WebSocketDisconnect:
        chat_manager.disconnect_user(websocket, session_id)
    except Exception as e:
        print(f"WebSocket error: {e}")
        chat_manager.disconnect_user(websocket, session_id)

@router.websocket("/ws/admin/{admin_id}")
async def websocket_chat_admin(websocket: WebSocket, admin_id: int):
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
                    # Send message to user session
                    await chat_manager.send_to_session(session_id, {
                        "type": "message",
                        "id": str(uuid.uuid4()),
                        "sender": "admin",
                        "senderName": message_data.get("senderName", "Admin"),
                        "message": message_data["message"],
                        "timestamp": datetime.now().isoformat()
                    })
                    
    except WebSocketDisconnect:
        chat_manager.disconnect_admin(admin_id)
    except Exception as e:
        print(f"Admin WebSocket error: {e}")
        chat_manager.disconnect_admin(admin_id)

@router.post("/sessions/{session_id}/end")
async def end_chat_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """End a chat session"""
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    session = db.query(ChatSession).filter(ChatSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    
    session.is_active = False
    session.ended_at = datetime.now()
    db.commit()
    
    # Notify user that chat has ended
    await chat_manager.send_to_session(session_id, {
        "type": "chat_ended",
        "message": "Chat session has been ended by admin. Thank you for contacting us!"
    })
    
    return {"message": "Chat session ended successfully"}