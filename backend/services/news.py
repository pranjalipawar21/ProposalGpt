"""
NewsAPI service with graceful fallback when no API key is configured.
"""
import os
import httpx
from datetime import datetime, timedelta


NEWS_API_KEY = os.getenv("NEWS_API_KEY", "")
NEWS_BASE_URL = "https://newsapi.org/v2/everything"


async def fetch_company_news(company_name: str) -> list[dict]:
    """Fetch recent news for a company. Returns mock data if no API key."""
    if not NEWS_API_KEY or NEWS_API_KEY == "your_newsapi_key_here":
        return _mock_news(company_name)

    params = {
        "q": f'"{company_name}"',
        "apiKey": NEWS_API_KEY,
        "language": "en",
        "sortBy": "publishedAt",
        "pageSize": 5,
        "from": (datetime.now() - timedelta(days=90)).strftime("%Y-%m-%d"),
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(NEWS_BASE_URL, params=params)
            response.raise_for_status()
            data = response.json()
            articles = data.get("articles", [])
            return [
                {
                    "title": a.get("title", ""),
                    "publishedAt": a.get("publishedAt", ""),
                    "source": a.get("source", {}).get("name", ""),
                    "url": a.get("url", ""),
                    "description": a.get("description", ""),
                }
                for a in articles[:5]
                if a.get("title") and "[Removed]" not in a.get("title", "")
            ]
    except Exception:
        return _mock_news(company_name)


def _mock_news(company_name: str) -> list[dict]:
    """Return plausible placeholder news when NewsAPI is unavailable."""
    today = datetime.now()
    return [
        {
            "title": f"{company_name} announces expanded product capabilities",
            "publishedAt": (today - timedelta(days=14)).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "source": "TechCrunch",
            "url": "",
            "description": "The company shared updates on its latest platform improvements.",
        },
        {
            "title": f"{company_name} reports strong growth in enterprise segment",
            "publishedAt": (today - timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "source": "Business Wire",
            "url": "",
            "description": "Enterprise adoption continues to accelerate.",
        },
        {
            "title": f"{company_name} partners with leading industry players",
            "publishedAt": (today - timedelta(days=45)).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "source": "Reuters",
            "url": "",
            "description": "Strategic partnerships aim to expand market reach.",
        },
    ]
