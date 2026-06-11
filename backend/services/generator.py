import anthropic
import os

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", ""))

SECTIONS = [
    (
        "executive_summary",
        """Write a compelling 3-paragraph executive summary for this proposal.
Paragraph 1: Acknowledge the prospect's current situation and challenges.
Paragraph 2: Introduce the proposed solution and why it's the right fit.
Paragraph 3: State the key business outcomes they can expect.
Be specific, confident, and reference actual details from the brief. No generic filler.""",
    ),
    (
        "problem_statement",
        """Write a sharp problem statement section (3–4 paragraphs).
- Describe the pain point in the prospect's own world (use their industry language)
- Quantify the cost of inaction (use plausible industry statistics if specific data isn't available)
- Explain why existing solutions fall short
- Build urgency without being pushy
Reference the specific pain point from the brief.""",
    ),
    (
        "proposed_solution",
        """Write a proposed solution section.
- Start with a one-sentence positioning statement
- Describe 3 specific capabilities that address their pain points (use bold headers for each)
- For each capability, connect it directly back to something from the prospect brief
- End with a brief paragraph on the implementation approach
Keep it specific to this prospect, not a generic product pitch.""",
    ),
    (
        "roi_estimate",
        """Write an ROI / Business Impact section.
- Include 3 specific, quantified business outcomes (time saved, cost reduced, revenue increased)
- Use realistic estimates based on the deal size and industry mentioned in the brief
- Format as a clean list with bold metric labels
- Add a short paragraph explaining the payback period
- End with a total value summary statement
Make the numbers feel earned and credible, not inflated.""",
    ),
    (
        "pricing_table",
        """Write a pricing section with 3 tiers formatted in clean markdown.
Base the pricing around the deal size mentioned in the brief.
Format:
## Investment

| Plan | Price | Best For | Key Inclusions |
|------|-------|----------|----------------|
| Starter | $X/mo | ... | ... |
| Professional | $X/mo | ... | ... |
| Enterprise | Custom | ... | ... |

After the table, add a short paragraph about what's included in all plans (onboarding, support, etc.)
Highlight which tier is the recommended fit for this prospect.""",
    ),
    (
        "next_steps",
        """Write a clear Next Steps section.
List exactly 4 concrete action items as a numbered list.
Each item should include:
- The action (what happens)
- The owner (who does it — prospect or our team)
- A realistic timeframe

End with a warm but confident closing paragraph that creates light urgency and invites a response.
Sign off professionally.""",
    ),
]


async def generate_proposal(brief: str, brand_voice: str = "") -> dict:
    """Generate all proposal sections using Claude."""
    voice_guide = brand_voice or (
        "Professional and consultative tone. Confident without being pushy. "
        "Use plain business language. Avoid jargon and buzzwords. "
        "Write in second person (you/your) when addressing the prospect."
    )

    sections = {}

    for section_key, instruction in SECTIONS:
        prompt = f"""You are a senior B2B sales consultant writing a personalized sales proposal.

PROSPECT BRIEF:
{brief}

BRAND VOICE / STYLE:
{voice_guide}

YOUR TASK:
{instruction}

RULES:
- Reference specific details from the prospect brief wherever possible
- Do NOT use placeholder text like [Company Name] — use the actual company name
- Do NOT write generic copy that could apply to any company
- Output only the section content, no meta-commentary or section title headers
- Use markdown formatting (bold, lists) where appropriate for readability"""

        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=700,
            messages=[{"role": "user", "content": prompt}],
        )

        sections[section_key] = message.content[0].text.strip()

    return sections


async def extract_brand_voice(text: str) -> str:
    """Extract brand voice guidelines from an uploaded proposal sample."""
    prompt = f"""Analyze this sales proposal excerpt and extract a concise brand voice guide.

Output ONLY a short style guide (5–7 bullet points) describing:
- Tone (formal/casual/confident/warm/etc.)
- Sentence structure tendencies
- How they refer to the customer
- Terminology or phrases they favor
- Anything they avoid
- Overall personality of the writing

PROPOSAL EXCERPT:
{text[:3000]}

Output only the bullet points, nothing else."""

    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=300,
        messages=[{"role": "user", "content": prompt}],
    )

    return message.content[0].text.strip()
