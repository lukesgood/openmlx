"""Prompts routes for managing prompt templates."""

from typing import List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from openmlx_backend.models import PromptTemplate
from openmlx_backend.services.storage_service import StorageService

router = APIRouter(prefix="/prompts", tags=["prompts"])


class CreatePromptRequest(BaseModel):
    """Request model for creating a prompt."""

    name: str
    description: str = ""
    content: str
    tags: List[str] = []


class UpdatePromptRequest(BaseModel):
    """Request model for updating a prompt."""

    name: str = None
    description: str = None
    content: str = None
    tags: List[str] = None


@router.get("", response_model=List[PromptTemplate])
async def list_prompts() -> List[PromptTemplate]:
    """Get all prompt templates.

    Returns:
        List[PromptTemplate]: List of all prompt templates.
    """
    storage_service = StorageService()
    return storage_service.load_prompts()


@router.post("", response_model=PromptTemplate)
async def create_prompt(request: CreatePromptRequest) -> PromptTemplate:
    """Create a new prompt template.

    Args:
        request: CreatePromptRequest with prompt details.

    Returns:
        PromptTemplate: Created prompt template.
    """
    storage_service = StorageService()

    # Generate ID from name (simple slug)
    prompt_id = request.name.lower().replace(" ", "-")

    # Create new prompt
    new_prompt = PromptTemplate(
        id=prompt_id,
        name=request.name,
        description=request.description,
        content=request.content,
        tags=request.tags,
    )

    # Load existing prompts
    prompts = storage_service.load_prompts()

    # Check if prompt already exists
    if any(p.id == prompt_id for p in prompts):
        raise HTTPException(status_code=409, detail=f"Prompt '{prompt_id}' already exists")

    # Add new prompt and save
    prompts.append(new_prompt)
    storage_service.save_prompts(prompts)

    return new_prompt


@router.delete("/{prompt_id}", response_model=dict)
async def delete_prompt(prompt_id: str) -> dict:
    """Delete a prompt template.

    Args:
        prompt_id: The prompt template ID.

    Returns:
        dict: Status response.

    Raises:
        HTTPException: If prompt not found.
    """
    storage_service = StorageService()

    # Load existing prompts
    prompts = storage_service.load_prompts()

    # Find and remove the prompt
    prompt_to_delete = None
    for i, prompt in enumerate(prompts):
        if prompt.id == prompt_id:
            prompt_to_delete = prompts.pop(i)
            break

    if not prompt_to_delete:
        raise HTTPException(status_code=404, detail=f"Prompt '{prompt_id}' not found")

    # Save updated prompts
    storage_service.save_prompts(prompts)

    return {"status": "ok"}
