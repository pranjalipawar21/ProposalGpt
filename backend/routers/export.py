"""
PDF export router.
"""
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from utils.pdf import generate_pdf

router = APIRouter()


class ExportRequest(BaseModel):
    company_name: str
    sections: dict


@router.post("/pdf")
async def export_pdf(req: ExportRequest):
    """Generate and return a PDF file for the proposal."""
    try:
        pdf_bytes = generate_pdf(req.sections, req.company_name)
        filename = f"{req.company_name.replace(' ', '_')}_Proposal.pdf"
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
