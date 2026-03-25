import subprocess
import json

def run_newton(tool: str, args: dict = {}) -> dict:
    try:
        process = subprocess.Popen(
            "npx -y @newtonschool/newton-mcp@latest",
            shell=True,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )

        def send(msg):
            process.stdin.write(json.dumps(msg) + "\n")
            process.stdin.flush()

        send({"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"nstudy-ai","version":"1.0.0"}}})
        process.stdout.readline()  # read init response

        send({"jsonrpc":"2.0","method":"notifications/initialized","params":{}})

        send({"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":tool,"arguments":args}})

        line2 = process.stdout.readline()
        process.stdin.close()

        parsed = json.loads(line2.strip())
        content = parsed.get("result", {}).get("content", [])
        if content:
            return json.loads(content[0].get("text", "{}"))
        return parsed.get("result", {})

    except Exception as e:
        return {"error": str(e)}

def get_me():
    return run_newton("get_me")

def list_courses():
    return run_newton("list_courses")

def get_assignments():
    return run_newton("get_assignments")

def get_leaderboard():
    return run_newton("get_leaderboard")

def get_question_of_the_day():
    return run_newton("get_question_of_the_day")

def get_arena_stats():
    return run_newton("get_arena_stats")

def get_upcoming_schedule():
    return run_newton("get_upcoming_schedule")

def get_full_context() -> dict:
    return {
        "me":          get_me(),
        "courses":     list_courses(),
        "assignments": get_assignments(),
        "leaderboard": get_leaderboard(),
        "qotd":        get_question_of_the_day(),
        "arena":       get_arena_stats(),
        "schedule":    get_upcoming_schedule(),
    }
