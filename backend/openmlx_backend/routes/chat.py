"""Chat routes for conversations and messaging."""

import json
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from openmlx_backend.db import get_db_session
from openmlx_backend.models import (
    Conversation,
    ConversationWithMessages,
    ChatRequest,
    Message,
)
from openmlx_backend.services.chat_service import ChatService
from openmlx_backend.utils.errors import (
    ConversationNotFoundError,
    APIError,
)

router = APIRouter(prefix="/conversations", tags=["chat"])


def _format_as_markdown(conversation: ConversationWithMessages) -> str:
    """Format a conversation with messages as Markdown.

    Args:
        conversation: ConversationWithMessages object to format.

    Returns:
        str: Markdown formatted conversation.
    """
    lines = [
        f"# {conversation.title}",
        f"*Model: {conversation.model_id}*",
        f"*Created: {conversation.created_at.isoformat()}*",
        "",
    ]

    if conversation.system_prompt:
        lines.extend([
            "## System Prompt",
            f"{conversation.system_prompt}",
            "",
        ])

    lines.append("## Messages")
    lines.append("")

    for message in conversation.messages:
        role = message.role.upper()
        lines.append(f"### {role}")
        lines.append(f"{message.content}")
        lines.append("")

    return "\n".join(lines)


@router.post("/chat", response_model=None)
async def chat_stream(
    request: ChatRequest,
    db: Session = Depends(get_db_session),
) -> StreamingResponse:
    """Stream chat response using SSE (Server-Sent Events).

    Args:
        request: ChatRequest with conversation_id, model_id, messages, etc.
        db: Database session.

    Returns:
        StreamingResponse: SSE stream of tokens.
    """
    chat_service = ChatService(db)

    # Create or get conversation
    try:
        if request.conversation_id:
            conversation = chat_service.get_conversation(request.conversation_id)
        else:
            # Create new conversation
            title = request.title or "New Conversation"
            conversation = chat_service.create_conversation(
                title=title,
                model_id=request.model_id,
                system_prompt=request.system_prompt,
            )
    except ConversationNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e.message))

    # Save user message if provided
    if request.messages:
        last_message = request.messages[-1]
        if last_message.get("role") == "user":
            chat_service.save_message(
                conversation_id=conversation.id,
                role="user",
                content=last_message.get("content", ""),
            )

    async def generate_response():
        """Generate streaming response with SSE format."""
        # Stub implementation: simulate streaming tokens
        response_text = "This is a streamed response from the model."

        for i, token in enumerate(response_text.split()):
            # Format as SSE
            data = json.dumps({
                "token": token + " ",
                "index": i,
            })
            yield f"data: {data}\n\n"

        # Save assistant response
        chat_service.save_message(
            conversation_id=conversation.id,
            role="assistant",
            content=response_text,
        )

        # Send completion marker
        yield f"data: {json.dumps({'done': True, 'conversation_id': conversation.id})}\n\n"

    return StreamingResponse(
        generate_response(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


@router.get("", response_model=List[Conversation])
async def list_conversations(
    db: Session = Depends(get_db_session),
) -> List[Conversation]:
    """List all conversations.

    Args:
        db: Database session.

    Returns:
        List[Conversation]: List of all conversations.
    """
    chat_service = ChatService(db)
    return chat_service.list_conversations()


@router.post("", response_model=Conversation)
async def create_conversation(
    title: str,
    model_id: str,
    system_prompt: Optional[str] = None,
    db: Session = Depends(get_db_session),
) -> Conversation:
    """Create a new conversation.

    Args:
        title: Conversation title.
        model_id: Model ID to use for the conversation.
        system_prompt: Optional system prompt.
        db: Database session.

    Returns:
        Conversation: Created conversation.
    """
    chat_service = ChatService(db)
    return chat_service.create_conversation(
        title=title,
        model_id=model_id,
        system_prompt=system_prompt,
    )


@router.get("/{conversation_id}", response_model=ConversationWithMessages)
async def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db_session),
) -> ConversationWithMessages:
    """Get a conversation with all its messages.

    Args:
        conversation_id: The conversation ID.
        db: Database session.

    Returns:
        ConversationWithMessages: The conversation with all messages.

    Raises:
        HTTPException: If conversation not found.
    """
    chat_service = ChatService(db)
    try:
        conversation = chat_service.get_conversation(conversation_id)
    except ConversationNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e.message))

    # Convert to schema with messages
    return ConversationWithMessages(
        id=conversation.id,
        title=conversation.title,
        model_id=conversation.model_id,
        system_prompt=conversation.system_prompt,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        pinned=conversation.pinned,
        messages=[
            Message(
                id=msg.id,
                conversation_id=msg.conversation_id,
                role=msg.role,
                content=msg.content,
                created_at=msg.created_at,
                metadata=msg.metadata,
            )
            for msg in conversation.messages
        ],
    )


@router.delete("/{conversation_id}", response_model=dict)
async def delete_conversation(
    conversation_id: str,
    db: Session = Depends(get_db_session),
) -> dict:
    """Delete a conversation and all its messages.

    Args:
        conversation_id: The conversation ID.
        db: Database session.

    Returns:
        dict: Status response.

    Raises:
        HTTPException: If conversation not found.
    """
    chat_service = ChatService(db)
    try:
        chat_service.delete_conversation(conversation_id)
    except ConversationNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e.message))

    return {"status": "ok"}


@router.get("/{conversation_id}/export", response_model=None)
async def export_conversation(
    conversation_id: str,
    format: str = Query("markdown", regex="^(markdown|json)$"),
    db: Session = Depends(get_db_session),
):
    """Export a conversation in Markdown or JSON format.

    Args:
        conversation_id: The conversation ID.
        format: Export format ("markdown" or "json").
        db: Database session.

    Returns:
        StreamingResponse: File download with appropriate content type.

    Raises:
        HTTPException: If conversation not found or invalid format.
    """
    chat_service = ChatService(db)
    try:
        conversation_db = chat_service.get_conversation(conversation_id)
    except ConversationNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e.message))

    # Convert to schema
    conversation = ConversationWithMessages(
        id=conversation_db.id,
        title=conversation_db.title,
        model_id=conversation_db.model_id,
        system_prompt=conversation_db.system_prompt,
        created_at=conversation_db.created_at,
        updated_at=conversation_db.updated_at,
        pinned=conversation_db.pinned,
        messages=[
            Message(
                id=msg.id,
                conversation_id=msg.conversation_id,
                role=msg.role,
                content=msg.content,
                created_at=msg.created_at,
                metadata=msg.metadata,
            )
            for msg in conversation_db.messages
        ],
    )

    if format == "markdown":
        content = _format_as_markdown(conversation)
        filename = f"{conversation.title.replace(' ', '_')}.md"
        media_type = "text/markdown"
    else:  # json
        export_data = {
            "conversation": conversation.model_dump(mode="json"),
        }
        content = json.dumps(export_data, indent=2, default=str)
        filename = f"{conversation.title.replace(' ', '_')}.json"
        media_type = "application/json"

    return StreamingResponse(
        iter([content]),
        media_type=media_type,
        headers={
            "Content-Disposition": f"attachment; filename={filename}",
        },
    )
