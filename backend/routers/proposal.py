"""
Proposal generation router.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from services.scraper import scrape_company_website
from services.news import fetch_company_news
from services.assembler import assemble_brief
from services.generator import generate_proposal, extract_brand_voice

router = APIRouter()


class GenerateRequest(BaseModel):
    company_url: str
    company_name: str
    deal_size: str
    pain_point: str
    decision_maker: str
    differentiator: str
    notes: Optional[str] = ""
    brand_voice: Optional[str] = ""


class ExtractVoiceRequest(BaseModel):
    text: str


@router.post("/generate")
async def generate(req: GenerateRequest):
    """Full pipeline: research → assemble → generate → return."""
    try:
        # Step 1: Research
        scraped = await scrape_company_website(req.company_url)
        news = await fetch_company_news(req.company_name)

        # Step 2: Assemble brief
        intake = req.model_dump()
        brief = assemble_brief(scraped, news, intake)

        # Step 3: Generate proposal
        sections = await generate_proposal(brief, req.brand_voice or "")

        return {
            "company_name": req.company_name,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "sections": sections,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/extract-voice")
async def extract_voice(req: ExtractVoiceRequest):
    """Extract brand voice from uploaded proposal text."""
    try:
        voice = await extract_brand_voice(req.text)
        return {"brand_voice": voice}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
