# Chat Models for Live Chat System
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class ChatSession(Base):
    __tablename__ = "chat_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(255), unique=True, index=True, nullable=False)
    user_name = Column(String(255), nullable=False)
    user_email = Column(String(255), nullable=False)
    user_phone = Column(String(50), nullable=False)
    is_active = Column(Boolean, default=True)
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    ended_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationship with messages
    messages = relationship("ChatMessage", back_populates="chat_session", cascade="all, delete-orphan")
    notifications = relationship("ChatNotification", back_populates="chat_session", cascade="all, delete-orphan")

class ChatMessage(Base):
    __tablename__ = "chat_messages"
    
    id = Column(Integer, primary_key=True, index=True)
    chat_session_id = Column(Integer, ForeignKey("chat_sessions.id"), nullable=False)
    sender = Column(String(50), nullable=False)  # 'user' or 'admin'
    sender_name = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    is_read = Column(Boolean, default=False)
    
    # Relationships
    chat_session = relationship("ChatSession", back_populates="messages")

class ChatNotification(Base):
    __tablename__ = "chat_notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    chat_session_id = Column(Integer, ForeignKey("chat_sessions.id"), nullable=False)
    admin_id = Column(Integer, ForeignKey("admins.id"), nullable=True)  # If specific admin
    message = Column(String(255), nullable=False)
    notification_type = Column(String(50), nullable=False)  # 'new_chat', 'new_message', 'chat_ended'
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    chat_session = relationship("ChatSession", back_populates="notifications")
    admin = relationship("Admin", foreign_keys=[admin_id])

# Add to existing User model if needed
# class User(Base):
#     __tablename__ = "users"
#     
#     # ... existing fields ...
#     
#     # Add relationship for notifications
#     chat_notifications = relationship("ChatNotification", foreign_keys=[ChatNotification.admin_id])