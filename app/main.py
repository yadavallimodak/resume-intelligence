import argparse
from pathlib import Path

from app.analyzer import analyzer_chain
from app.matcher import matcher_chain
from app.improver import improver_chain
from app.coach import coach_with_memory
from app.parsers import extract_resume_text
from app.utils import classify_candidate


def read_job_text(path: str) -> str:
    return Path(path).read_text(encoding="utf-8").strip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--resume", type=str, required=True, help="Path to resume (.pdf/.docx/.txt)")
    parser.add_argument("--job", type=str, required=False, help="Path to job description (.txt)")
    parser.add_argument("--session", type=str, default="user_123", help="Session id for memory coach")
    args = parser.parse_args()

    resume_text = extract_resume_text(args.resume)
    job_text = read_job_text(args.job) if args.job else None

    # 1) Analyze resume (structured output)
    analysis_result = analyzer_chain.invoke({"resume": resume_text})
    category = classify_candidate(analysis_result)

    print(f"\n👤 Candidate Type: {category}")
    print(f"📊 ATS Score: {analysis_result.ats_score}")
    print(f"✅ Skills: {analysis_result.skills}")
    print(f"💪 Strengths: {analysis_result.strengths}")
    print(f"⚠️ Weaknesses: {analysis_result.weaknesses}")

    # 2) If job description provided → match
    match_result = None
    if job_text:
        match_result = matcher_chain.invoke({"resume": resume_text, "job_description": job_text})
        print(f"\n📈 Match Percentage: {match_result.match_percentage}%")
        print(f"✅ Matching Skills: {match_result.matching_skills}")
        print(f"❌ Missing Skills: {match_result.missing_skills}")
        print(f"💡 Recommendations: {match_result.recommendations}")

    # 3) Resume improvement suggestions (always useful)
    suggestions = improver_chain.invoke({"resume": resume_text, "analysis": str(analysis_result)})
    print("\n📝 Improvement Suggestions:\n")
    print(suggestions)

    # 4) Seed coach memory (works with or without job description)
    seed = (
        f"Candidate type: {category}. "
        f"Skills: {analysis_result.skills}. "
        f"Strengths: {analysis_result.strengths}. "
        f"Weaknesses: {analysis_result.weaknesses}. "
        f"ATS score: {analysis_result.ats_score}."
    )
    if match_result:
        seed += f" Match score: {match_result.match_percentage}%. Missing skills: {match_result.missing_skills}."

    coach_with_memory.invoke(
        {"input": seed},
        config={"configurable": {"session_id": args.session}},
    )

    # 5) Interactive coaching loop
    print("\n🤖 Career Coach ready. Ask questions. Type 'exit' to quit.\n")
    while True:
        q = input("You: ").strip()
        if q.lower() in {"exit", "quit"}:
            break
        response = coach_with_memory.invoke(
            {"input": q},
            config={"configurable": {"session_id": args.session}},
        )
        print(f"Coach: {response}\n")


if __name__ == "__main__":
    main()
