from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import research, proposal, export

app = FastAPI(title="ProposalGPT API", version="1.0.0", docs_url="/docs")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(research.router, prefix="/api/research", tags=["research"])
app.include_router(proposal.router, prefix="/api/proposal", tags=["proposal"])
app.include_router(export.router, prefix="/api/export", tags=["export"])


@app.get("/")
def root():
    return {"status": "ProposalGPT API running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
