"""
Research router — scrape + news endpoints.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.scraper import scrape_company_website
from services.news import fetch_company_news

router = APIRouter()


class ResearchRequest(BaseModel):
    url: str
    company_name: str


@router.post("/")
async def run_research(req: ResearchRequest):
    """Run the full research pipeline: scrape website + fetch news."""
    try:
        scraped, news = await scrape_company_website(req.url), []
        news = await fetch_company_news(req.company_name)
        return {
            "scraped": scraped,
            "news": news,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
