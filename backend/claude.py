"""
Claude API helpers — uses claude-sonnet-4-6 for AI features.
"""
import os
from anthropic import Anthropic

client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
MODEL = "claude-sonnet-4-6"


def roast_progress(data: dict) -> str:
    """Generate a brutal-but-funny roast of the student's progress."""
    prompt = f"""You are a savage but motivational coding mentor.
Roast this Newton School student's progress in 3-4 sentences. Be funny, specific, and reference their actual stats.
End with one genuinely encouraging line.

Student data:
{data}"""
    response = client.messages.create(
        model=MODEL,
        max_tokens=300,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.content[0].text


def battle_plan(data: dict) -> str:
    """Generate a personalized study plan based on current progress."""
    prompt = f"""You are an elite study strategist for a coding bootcamp student.
Based on this student's Newton School data, create a focused 7-day battle plan.
Format it as a numbered list with specific, actionable items.
Prioritize weak areas and upcoming deadlines.

Student data:
{data}"""
    response = client.messages.create(
        model=MODEL,
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.content[0].text


def chat_with_context(message: str, data: dict, history: list[dict] | None = None) -> str:
    """Chat with Claude using student context."""
    system = f"""You are NStudy AI, a helpful assistant for Newton School students.
You have access to the student's progress data. Be concise, friendly, and actionable.
When asked about progress, reference specific numbers from their data.

Student data:
{data}"""

    messages = []
    if history:
        messages.extend(history)
    messages.append({"role": "user", "content": message})

    response = client.messages.create(
        model=MODEL,
        max_tokens=500,
        system=system,
        messages=messages,
    )
    return response.content[0].text
