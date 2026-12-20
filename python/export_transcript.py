"""匯出去識別化的 Claude Code 對話紀錄（Markdown）。

依課程指引第 6、10 章：
- 對話紀錄要提供可閱讀的文字檔，並去識別化、註明刪節範圍；
- 不得繳交 AI 的隱藏思考內容（thinking），本程式一律不輸出。

用法（在 repo 根目錄）：
    .venv\\Scripts\\python.exe python/export_transcript.py --out docs/transcripts/stage0_planning.md \
        --title "階段 0：專題規劃" --until "授權你代我執行 commit"

預設讀取本專案在 ~/.claude/projects/ 下最新的對話檔（.jsonl）。
"""
import argparse
import json
import re
from pathlib import Path

PROJECT_DIR_NAME = "c--Users-carol-OneDrive----GitHub-forest-probability-academy"

# 會被整段刪除的系統或編輯器自動附加內容（不是使用者自己寫的）
STRIP_BLOCKS = [
    r"<system-reminder>.*?</system-reminder>",
    r"<ide_selection>.*?</ide_selection>",
    r"<ide_opened_file>.*?</ide_opened_file>",
    r"<local-command-caveat>.*?</local-command-caveat>",
    r"<local-command-stdout>.*?</local-command-stdout>",
    r"<command-name>.*?</command-name>",
    r"<command-message>.*?</command-message>",
    r"<command-args>.*?</command-args>",
]
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
WIN_USER_PATH_RE = re.compile(r"[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s`'\"]+", re.IGNORECASE)
POSIX_USER_PATH_RE = re.compile(r"/[A-Za-z]/Users/[^/\s`'\"]+", re.IGNORECASE)
USERNAME_RE = re.compile(r"\bcarol\b", re.IGNORECASE)
# 專案資料夾名稱中含本機使用者名稱，改成固定代稱
PROJECT_DIR_RE = re.compile(re.escape(PROJECT_DIR_NAME), re.IGNORECASE)


def redact(text):
    """刪除系統附加內容與個資，保留使用者與 AI 的文字。"""
    for pattern in STRIP_BLOCKS:
        text = re.sub(pattern, "", text, flags=re.DOTALL)
    text = re.sub(r"</?pasted_content[^>]*>", "", text)
    text = EMAIL_RE.sub("[已刪除 email]", text)
    text = PROJECT_DIR_RE.sub("[專案資料夾]", text)
    text = WIN_USER_PATH_RE.sub("~", text)
    text = POSIX_USER_PATH_RE.sub("~", text)
    text = USERNAME_RE.sub("[使用者]", text)
    return text.strip()


def default_session_file():
    folder = Path.home() / ".claude" / "projects" / PROJECT_DIR_NAME
    files = sorted(folder.glob("*.jsonl"), key=lambda p: p.stat().st_mtime)
    if not files:
        raise SystemExit(f"找不到對話檔：{folder}")
    return files[-1]


def tool_summary(block):
    """把一次工具呼叫縮成一行說明（不輸出檔案內容或指令全文）。"""
    name = block.get("name", "?")
    inp = block.get("input") or {}
    detail = inp.get("description") or inp.get("file_path") or inp.get("path") or ""
    if name == "AskUserQuestion":
        qs = [q.get("question", "") for q in inp.get("questions", [])]
        detail = "提問：" + "；".join(qs)
    return f"> 〔工具〕{name}：{redact(str(detail))}" if detail else f"> 〔工具〕{name}"


def text_of(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "\n".join(b.get("text", "") for b in content
                         if isinstance(b, dict) and b.get("type") == "text")
    return ""


COMPACT_MARKER = "This session is being continued from a previous conversation"
COMPACT_NOTE = ("〔系統訊息：對話太長，Claude Code 自動把前面的內容摘要後繼續。"
                "摘要由系統產生、不是使用者撰寫，內容不列出。〕")


def export(session_file, until=None, since=None):
    """since：從含此文字的使用者訊息開始輸出（含該則）；until：遇到含此文字的使用者訊息就停止（不含該則）。"""
    lines = []
    ask_ids = set()
    stopped = False
    started = since is None
    for raw in session_file.read_text(encoding="utf-8").splitlines():
        entry = json.loads(raw)
        if entry.get("isSidechain") or entry.get("type") not in ("user", "assistant"):
            continue
        content = (entry.get("message") or {}).get("content")
        if entry["type"] == "user":
            blocks = content if isinstance(content, list) else [{"type": "text", "text": content}]
            for b in blocks:
                if b.get("type") == "tool_result" and b.get("tool_use_id") in ask_ids:
                    lines.append("**使用者回答提問：** " + redact(text_of(b.get("content"))))
            text = redact(text_of(content))
            if not text:
                continue
            if not started and since in text:
                started = True
            if not started:
                continue
            if until and until in text:
                stopped = True
                break
            if entry.get("isCompactSummary") or text.startswith(COMPACT_MARKER):
                lines.append("---\n\n" + COMPACT_NOTE)
                continue
            lines.append("---\n\n### 使用者\n\n" + text)
        else:
            if not started or not isinstance(content, list):
                continue
            for b in content:
                kind = b.get("type")
                if kind == "text":   # AI 回覆給使用者的文字
                    t = redact(b.get("text", ""))
                    if t:
                        lines.append("### Claude Code\n\n" + t)
                elif kind == "tool_use":
                    if b.get("name") == "AskUserQuestion":
                        ask_ids.add(b.get("id"))
                    lines.append(tool_summary(b))
                # kind == "thinking"：AI 隱藏思考內容，依規定不輸出
    return lines, stopped


HEADER = """# {title}

> Claude Code（VS Code 擴充套件，模型 Claude Opus 5.5）對話紀錄，去識別化公開版。操作者：許伃萱。
>
> **公開處理（刪節範圍與原因）**
> - 已刪除：email 位址、本機使用者名稱與路徑（以 ~ 或 [使用者] 代替）、系統與編輯器自動附加的內容（非使用者撰寫）。
> - 不輸出：AI 的隱藏思考內容（依課程指引第 6 章）；工具執行結果與檔案全文（只保留一行工具呼叫摘要，實際檔案內容以 git commit 為準）。
> - 使用者與 AI 的對話文字未改寫。
"""


def main():
    ap = argparse.ArgumentParser(description="匯出去識別化對話紀錄")
    ap.add_argument("--session", type=Path, default=None, help="對話檔 .jsonl（預設：最新的一個）")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--title", default="Claude Code 對話紀錄")
    ap.add_argument("--until", default=None, help="遇到含此文字的使用者訊息就停止（不含該則）")
    ap.add_argument("--since", default=None, help="從含此文字的使用者訊息開始（含該則）")
    args = ap.parse_args()
    session = args.session or default_session_file()
    lines, stopped = export(session, args.until, args.since)
    if args.until and not stopped:
        raise SystemExit(f"找不到停止點：{args.until!r}")
    if args.since and not lines:
        raise SystemExit(f"找不到開始點：{args.since!r}")
    args.out.parent.mkdir(parents=True, exist_ok=True)
    body = HEADER.format(title=args.title) + "\n" + "\n\n".join(lines) + "\n"
    args.out.write_text(body, encoding="utf-8", newline="\n")
    print(f"已輸出 {args.out}（{len(lines)} 段）")


if __name__ == "__main__":
    main()
