from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import shutil
import os
from pathlib import Path
from typing import Optional
import json

from app.analyzer import analyzer_chain
from app.matcher import matcher_chain
from app.improver import improver_chain
from app.parsers import extract_resume_text
from app.utils import classify_candidate

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

def save_upload_file(upload_file: UploadFile) -> Path:
    file_path = UPLOAD_DIR / upload_file.filename
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
    return file_path

@app.post("/api/analyze")
async def analyze_resume(resume: UploadFile = File(...)):
    try:
        file_path = save_upload_file(resume)
        resume_text = extract_resume_text(str(file_path))
        
        os.remove(file_path)

        analysis_result = analyzer_chain.invoke({"resume": resume_text})
        category = classify_candidate(analysis_result)
        
        return {
            "analysis": analysis_result.dict(),
            "category": category,
            "resume_text": resume_text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/match")
async def match_resume(
    resume_text: str = Form(...), 
    job_description: str = Form(...)
):
    try:
        match_result = matcher_chain.invoke({
            "resume": resume_text, 
            "job_description": job_description
        })
        return match_result.dict()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/improve")
async def improve_resume(
    resume_text: str = Form(...),
    analysis_json: str = Form(...)
):
    try:
        suggestions = improver_chain.invoke({
            "resume": resume_text, 
            "analysis": analysis_json
        })
        return {"suggestions": suggestions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Static File Serving (Frontend) ---
# Mount the assets folder (CSS, JS, Images)
app.mount("/assets", StaticFiles(directory="frontend/dist/assets"), name="assets")

# Serve the main entry point
@app.get("/")
async def read_index():
    return FileResponse("frontend/dist/index.html")

# Catch-all for other static files (like vite.svg) or SPA routing
@app.get("/{full_path:path}")
async def serve_frontend(full_path: str):
    # Check if file exists in frontend/dist
    possible_path = Path("frontend/dist") / full_path
    if possible_path.is_file():
        return FileResponse(possible_path)
    # Fallback to index.html for SPA routing (if needed)
    return FileResponse("frontend/dist/index.html")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
