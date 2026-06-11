"""
Web scraper service using httpx + BeautifulSoup.
No Playwright dependency — works on all platforms including Railway free tier.
"""
import httpx
from bs4 import BeautifulSoup
import re


HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/122.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
}


async def scrape_company_website(url: str) -> dict:
    """Fetch and parse a company website, returning structured content."""
    try:
        async with httpx.AsyncClient(
            headers=HEADERS,
            follow_redirects=True,
            timeout=20.0,
        ) as client:
            response = await client.get(url)
            response.raise_for_status()
            html = response.text
    except httpx.TimeoutException:
        return _empty_result("Request timed out")
    except httpx.HTTPStatusError as e:
        return _empty_result(f"HTTP {e.response.status_code}")
    except Exception as e:
        return _empty_result(str(e))

    soup = BeautifulSoup(html, "html.parser")

    # Remove script/style noise
    for tag in soup(["script", "style", "noscript", "nav", "footer"]):
        tag.decompose()

    return {
        "title": _get_title(soup),
        "hero_text": _extract_hero(soup),
        "about": _extract_section(soup, ["about", "mission", "who we are", "our story"]),
        "products": _extract_section(soup, ["product", "solution", "platform", "feature", "how it works"]),
        "customers": _extract_section(soup, ["customer", "client", "case study", "trusted by", "used by"]),
    }


def _get_title(soup: BeautifulSoup) -> str:
    if soup.title and soup.title.string:
        return soup.title.string.strip()
    og = soup.find("meta", property="og:title")
    if og and og.get("content"):
        return og["content"].strip()
    return ""


def _extract_hero(soup: BeautifulSoup) -> str:
    """Extract the main hero/headline text — typically the most prominent h1 + p."""
    h1 = soup.find("h1")
    if not h1:
        return ""
    hero = h1.get_text(strip=True)

    # Look for an adjacent or following paragraph
    sibling = h1.find_next_sibling(["p", "h2"])
    if sibling:
        hero += " " + sibling.get_text(strip=True)

    return _clean(hero)


def _extract_section(soup: BeautifulSoup, keywords: list[str]) -> str:
    """Find a section by keyword match in headings and grab surrounding text."""
    for tag in soup.find_all(["h1", "h2", "h3", "h4"]):
        text = tag.get_text(strip=True).lower()
        if any(k in text for k in keywords):
            chunks = []
            for sibling in tag.next_siblings:
                if len(chunks) >= 4:
                    break
                if hasattr(sibling, "get_text"):
                    t = sibling.get_text(strip=True)
                    if t:
                        chunks.append(t)
            if chunks:
                return _clean(" ".join(chunks))

    # Fallback: look inside <p> tags
    for p in soup.find_all("p"):
        text = p.get_text(strip=True).lower()
        if any(k in text for k in keywords):
            return _clean(p.get_text(strip=True))

    return ""


def _clean(text: str) -> str:
    """Remove excess whitespace and truncate."""
    text = re.sub(r"\s+", " ", text).strip()
    return text[:600]


def _empty_result(error: str) -> dict:
    return {
        "title": "",
        "hero_text": f"[Scraping unavailable: {error}]",
        "about": "",
        "products": "",
        "customers": "",
    }
