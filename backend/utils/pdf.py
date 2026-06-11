"""
PDF export utility using WeasyPrint.
Falls back to a simple bytes response if WeasyPrint is unavailable.
"""
import markdown
import re


def generate_pdf(sections: dict, company_name: str) -> bytes:
    """Convert proposal sections dict to a styled PDF bytes object."""
    try:
        from weasyprint import HTML
        html = _build_html(sections, company_name)
        return HTML(string=html).write_pdf()
    except ImportError:
        # WeasyPrint has native lib dependencies — fallback to HTML bytes
        html = _build_html(sections, company_name)
        return html.encode("utf-8")


def _build_html(sections: dict, company_name: str) -> str:
    section_labels = {
        "executive_summary": "Executive Summary",
        "problem_statement": "The Challenge",
        "proposed_solution": "Our Solution",
        "roi_estimate": "Business Impact",
        "pricing_table": "Investment",
        "next_steps": "Next Steps",
    }

    sections_html = ""
    for key, label in section_labels.items():
        content = sections.get(key, "")
        # Convert markdown to HTML
        content_html = markdown.markdown(
            content,
            extensions=["tables", "fenced_code"],
        )
        sections_html += f"""
        <div class="section">
            <h2>{label}</h2>
            <div class="content">{content_html}</div>
        </div>
        """

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Proposal for {company_name}</title>
  <style>
    @page {{
      margin: 60px 70px;
      size: A4;
    }}
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      color: #1a1a2e;
      font-size: 11pt;
      line-height: 1.7;
    }}
    .cover {{
      text-align: center;
      padding: 100px 0 80px;
      border-bottom: 3px solid #2563eb;
      margin-bottom: 48px;
    }}
    .cover-badge {{
      display: inline-block;
      background: #eff6ff;
      color: #1d4ed8;
      font-size: 9pt;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 20px;
      margin-bottom: 24px;
    }}
    .cover h1 {{
      font-size: 28pt;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 12px;
    }}
    .cover h1 span {{
      color: #2563eb;
    }}
    .cover p {{
      font-size: 12pt;
      color: #64748b;
    }}
    .section {{
      margin-bottom: 40px;
      page-break-inside: avoid;
    }}
    .section h2 {{
      font-size: 15pt;
      font-weight: 700;
      color: #1e40af;
      border-left: 4px solid #2563eb;
      padding-left: 12px;
      margin-bottom: 16px;
    }}
    .content p {{ margin-bottom: 12px; }}
    .content ul, .content ol {{
      padding-left: 20px;
      margin-bottom: 12px;
    }}
    .content li {{ margin-bottom: 6px; }}
    .content strong {{ color: #0f172a; }}
    table {{
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 10pt;
    }}
    th {{
      background: #2563eb;
      color: white;
      padding: 10px 14px;
      text-align: left;
      font-weight: 600;
    }}
    td {{
      padding: 10px 14px;
      border: 1px solid #e2e8f0;
    }}
    tr:nth-child(even) td {{ background: #f8fafc; }}
    .footer {{
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      color: #94a3b8;
      font-size: 9pt;
    }}
  </style>
</head>
<body>
  <div class="cover">
    <div class="cover-badge">Confidential Proposal</div>
    <h1>Proposal for <span>{company_name}</span></h1>
    <p>Prepared exclusively for your team</p>
  </div>

  {sections_html}

  <div class="footer">
    This proposal is confidential and prepared exclusively for {company_name}.
  </div>
</body>
</html>"""
