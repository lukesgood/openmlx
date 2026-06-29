"""Chat service for managing conversations and messages."""

import uuid
from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session

from openmlx_backend.db.models import Conversation, Message
from openmlx_backend.utils.errors import ConversationNotFoundError


class ChatService:
    """Service for managing conversations and messages."""

    def __init__(self, db_session: Session):
        """Initialize ChatService.

        Args:
            db_session: SQLAlchemy session instance.
        """
        self.db = db_session

    def create_conversation(
        self,
        title: str,
        model_id: str,
        system_prompt: Optional[str] = None,
    ) -> Conversation:
        """Create a new conversation.

        Args:
            title: Conversation title.
            model_id: Model ID to use for this conversation.
            system_prompt: Optional system prompt for the conversation.

        Returns:
            Conversation: Created conversation object.
        """
        conversation_id = str(uuid.uuid4())
        conversation = Conversation(
            id=conversation_id,
            title=title,
            model_id=model_id,
            system_prompt=system_prompt,
            pinned=False,
        )
        self.db.add(conversation)
        self.db.commit()
        self.db.refresh(conversation)
        return conversation

    def get_conversation(self, conversation_id: str) -> Conversation:
        """Get a conversation by ID.

        Args:
            conversation_id: The conversation ID.

        Returns:
            Conversation: The conversation object.

        Raises:
            ConversationNotFoundError: If conversation not found.
        """
        conversation = self.db.query(Conversation).filter(
            Conversation.id == conversation_id
        ).first()
        if not conversation:
            raise ConversationNotFoundError(f"Conversation {conversation_id} not found")
        return conversation

    def list_conversations(self) -> List[Conversation]:
        """List all conversations.

        Returns:
            List[Conversation]: List of all conversations, ordered by updated_at descending.
        """
        return self.db.query(Conversation).order_by(Conversation.updated_at.desc()).all()

    def save_message(
        self,
        conversation_id: str,
        role: str,
        content: str,
        metadata: Optional[str] = None,
    ) -> Message:
        """Save a message to a conversation.

        Args:
            conversation_id: The conversation ID.
            role: Message role ("user" or "assistant").
            content: Message content.
            metadata: Optional metadata (JSON string).

        Returns:
            Message: Created message object.

        Raises:
            ConversationNotFoundError: If conversation not found.
        """
        # Verify conversation exists
        self.get_conversation(conversation_id)

        message_id = str(uuid.uuid4())
        message = Message(
            id=message_id,
            conversation_id=conversation_id,
            role=role,
            content=content,
            metadata=metadata,
        )
        self.db.add(message)

        # Update conversation's updated_at
        conversation = self.get_conversation(conversation_id)
        conversation.updated_at = datetime.utcnow()

        self.db.commit()
        self.db.refresh(message)
        return message

    def delete_conversation(self, conversation_id: str) -> None:
        """Delete a conversation and all its messages.

        Args:
            conversation_id: The conversation ID.

        Raises:
            ConversationNotFoundError: If conversation not found.
        """
        conversation = self.get_conversation(conversation_id)
        self.db.delete(conversation)
        self.db.commit()

    def update_conversation(
        self,
        conversation_id: str,
        title: Optional[str] = None,
        system_prompt: Optional[str] = None,
        pinned: Optional[bool] = None,
    ) -> Conversation:
        """Update a conversation.

        Args:
            conversation_id: The conversation ID.
            title: Optional new title.
            system_prompt: Optional new system prompt.
            pinned: Optional new pinned status.

        Returns:
            Conversation: Updated conversation object.

        Raises:
            ConversationNotFoundError: If conversation not found.
        """
        conversation = self.get_conversation(conversation_id)

        if title is not None:
            conversation.title = title
        if system_prompt is not None:
            conversation.system_prompt = system_prompt
        if pinned is not None:
            conversation.pinned = pinned

        conversation.updated_at = datetime.utcnow()
        self.db.commit()
        self.db.refresh(conversation)
        return conversation
