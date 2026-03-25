"""
FastAPI backend for NStudy AI dashboard.
"""
import os
from contextlib import asynccontextmanager
from dotenv import load_dotenv

load_dotenv(override=True)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import newton
import claude


# ── Cached data ───────────────────────────────────────────────────────

_cache: dict = {}


def refresh_cache():
    """Fetch all Newton MCP data and cache it."""
    _cache["me"] = newton.get_me()
    _cache["courses"] = newton.list_courses()
    _cache["assignments"] = newton.get_assignments()
    _cache["leaderboard"] = newton.get_leaderboard()
    _cache["qotd"] = newton.get_question_of_the_day()
    _cache["arena"] = newton.get_arena_stats()
    _cache["schedule"] = newton.get_upcoming_schedule()


@asynccontextmanager
async def lifespan(app: FastAPI):
    refresh_cache()
    yield


app = FastAPI(title="NStudy AI", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Models ────────────────────────────────────────────────────────────


class ChatRequest(BaseModel):
    message: str
    history: list[dict] | None = None


# ── Endpoints ─────────────────────────────────────────────────────────


@app.get("/api/data")
def get_data():
    """Return all cached Newton data."""
    return _cache


@app.get("/api/assignments")
def get_assignments():
    return _cache.get("assignments", {})


@app.get("/api/leaderboard")
def get_leaderboard():
    return _cache.get("leaderboard", {})


@app.get("/api/qotd")
def get_qotd():
    return _cache.get("qotd", {})


@app.get("/api/schedule")
def get_schedule():
    return _cache.get("schedule", {})


@app.post("/api/chat")
def chat(req: ChatRequest):
    reply = claude.chat_with_context(req.message, _cache, req.history)
    return {"reply": reply}


@app.get("/api/roast")
def roast():
    text = claude.roast_progress(_cache)
    return {"roast": text}


@app.get("/api/plan")
def plan():
    text = claude.battle_plan(_cache)
    return {"plan": text}


@app.post("/api/refresh")
def refresh():
    """Re-fetch all data from Newton MCP."""
    refresh_cache()
    return {"status": "refreshed"}
