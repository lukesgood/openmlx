"""Pydantic schemas for OpenMLX backend API contracts."""

from datetime import datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel, ConfigDict


class Message(BaseModel):
    """Message schema for API responses."""

    id: str
    conversation_id: str
    role: str  # "user" or "assistant"
    content: str
    created_at: datetime
    metadata: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class Conversation(BaseModel):
    """Conversation schema for API responses."""

    id: str
    title: str
    model_id: str
    system_prompt: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    pinned: bool = False

    model_config = ConfigDict(from_attributes=True)


class ConversationWithMessages(BaseModel):
    """Conversation with all messages."""

    id: str
    title: str
    model_id: str
    system_prompt: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    pinned: bool = False
    messages: List[Message] = []

    model_config = ConfigDict(from_attributes=True)


class ChatRequest(BaseModel):
    """Request schema for chat endpoint."""

    conversation_id: Optional[str] = None
    title: Optional[str] = None
    model_id: str
    system_prompt: Optional[str] = None
    messages: List[Dict[str, str]]  # List of {"role": "user"/"assistant", "content": "..."}


class ChatResponse(BaseModel):
    """Response schema for chat endpoint."""

    conversation_id: str
    message: str
    model_id: str
    created_at: datetime


class ModelMetadata(BaseModel):
    """Model metadata schema."""

    model_id: str
    name: str
    description: Optional[str] = None
    size: Optional[str] = None
    quantization: Optional[str] = None
    downloaded: bool = False
    path: Optional[str] = None


class PromptTemplate(BaseModel):
    """Prompt template schema."""

    id: str
    name: str
    description: Optional[str] = None
    content: str
    tags: List[str] = []


class Settings(BaseModel):
    """Settings schema."""

    theme: str = "light"
    default_model: Optional[str] = None
    auto_save: bool = True
    font_size: int = 14
    other: Dict[str, Any] = {}

    model_config = ConfigDict(from_attributes=True)


class HealthResponse(BaseModel):
    """Health check response schema."""

    status: str  # "healthy" or "unhealthy"
    version: str
    database: str
    models: List[str] = []
    timestamp: datetime
