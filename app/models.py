from typing import List
from pydantic import BaseModel, Field


class ResumeAnalysis(BaseModel):
    skills: List[str] = Field(description="List of technical and soft skills found")
    experience_years: int = Field(description="Total years of experience")
    strengths: List[str] = Field(description="Key strengths of the candidate")
    weaknesses: List[str] = Field(description="Areas for improvement")
    ats_score: int = Field(description="ATS compatibility score out of 100")


class JobMatch(BaseModel):
    match_percentage: int = Field(description="Match percentage with job description")
    matching_skills: List[str] = Field(description="Skills that match the job")
    missing_skills: List[str] = Field(description="Skills required but missing")
    recommendations: List[str] = Field(description="Recommendations to improve match")
