from app.models import ResumeAnalysis


def classify_candidate(analysis: ResumeAnalysis) -> str:
    # Feel free to tweak thresholds
    if analysis.experience_years <= 2:
        return "Entry-level / Early career"
    return "Experienced professional"
