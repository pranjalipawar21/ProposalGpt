"""
Context assembler — merges scraped data, news, and intake form
into a structured brief passed to the AI generator.
"""
from datetime import datetime


def assemble_brief(
    scraped: dict,
    news: list[dict],
    intake: dict,
) -> str:
    """Combine all data sources into a rich prospect brief."""

    news_lines = "\n".join(
        f"  • {a['title']} — {a['source']} ({a['publishedAt'][:10] if a['publishedAt'] else 'recent'})"
        for a in news[:5]
    ) or "  • No recent news found"

    def val(key: str) -> str:
        v = scraped.get(key, "").strip()
        return v if v else "Not available from website"

    return f"""PROSPECT COMPANY BRIEF
══════════════════════════════════════════════════════

COMPANY: {intake.get('company_name', 'Unknown')}
WEBSITE: {intake.get('company_url', '')}
DATE: {datetime.now().strftime('%B %d, %Y')}

WEBSITE INTELLIGENCE (auto-scraped)
─────────────────────────────────────
Page Title:       {scraped.get('title', 'N/A')}
What They Do:     {val('hero_text')}
Their Products:   {val('products')}
Notable Clients:  {val('customers')}
Mission / About:  {val('about')}

RECENT NEWS (last 90 days)
─────────────────────────────────────
{news_lines}

DEAL CONTEXT (from salesperson)
─────────────────────────────────────
Deal Size:           {intake.get('deal_size', 'Not specified')}
Primary Pain Point:  {intake.get('pain_point', 'Not specified')}
Decision Maker:      {intake.get('decision_maker', 'Not specified')}
Key Differentiator:  {intake.get('differentiator', 'Not specified')}
Additional Notes:    {intake.get('notes', 'None') or 'None'}
"""
