from pydantic import BaseModel, HttpUrl
from typing import Optional


class IntakeForm(BaseModel):
    company_url: str
    company_name: str
    deal_size: str
    pain_point: str
    decision_maker: str
    differentiator: str
    notes: Optional[str] = ""
    brand_voice: Optional[str] = ""


class ProposalSections(BaseModel):
    executive_summary: str
    problem_statement: str
    proposed_solution: str
    roi_estimate: str
    pricing_table: str
    next_steps: str


class ProposalResult(BaseModel):
    company_name: str
    generated_at: str
    sections: ProposalSections


class ResearchResult(BaseModel):
    title: str
    hero_text: str
    about: str
    products: str
    customers: str
    news: list[dict]
