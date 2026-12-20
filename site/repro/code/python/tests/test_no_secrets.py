"""確認 repo 中沒有帳號、密碼、金鑰或 email 等個資（課程指引第 8、13 章）。

只檢查會進 git 的檔案：已追蹤的檔案＋未被 .gitignore 排除的新檔案。
"""
import re
import subprocess

from conftest import REPO_ROOT

SECRET_PATTERNS = {
    "帳密或金鑰賦值": re.compile(
        r"(password|passwd|pwd|secret|token|api[_-]?key)\s*[=:]\s*['\"]?[A-Za-z0-9_\-/+]{6,}",
        re.IGNORECASE),
    "私鑰": re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    "GitHub token": re.compile(r"gh[pousr]_[A-Za-z0-9]{30,}"),
    "AWS 金鑰": re.compile(r"AKIA[0-9A-Z]{16}"),
    "API 金鑰樣式": re.compile(r"\bsk-[A-Za-z0-9_\-]{20,}"),
}
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
# 允許出現 email 的檔案：renv.lock 內是第三方套件作者資訊（公開的套件中繼資料）
# site/repro/code/R/renv.lock 是同一份檔案複製進成果包（重現用）
EMAIL_ALLOWED_PREFIXES = ("R/renv.lock", "R/renv/", "site/repro/code/R/renv.lock")
FORBIDDEN_FILES = {".env", ".Renviron", ".httr-oauth", ".claude/settings.local.json"}
TEXT_SUFFIXES = {".md", ".txt", ".py", ".r", ".htm", ".html", ".css", ".js", ".csv",
                 ".json", ".lock", ".ini", ".yml", ".yaml", ".rproj", ".svg", ".srt", ""}


def repo_files():
    out = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=REPO_ROOT, capture_output=True, check=True)
    names = [n for n in out.stdout.decode("utf-8").split("\0") if n]
    return [n for n in names if (REPO_ROOT / n).is_file()]


def read_text(name):
    path = REPO_ROOT / name
    if path.suffix.lower() not in TEXT_SUFFIXES:
        return None
    try:
        return path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return None


def test_no_forbidden_files():
    found = [n for n in repo_files() if n in FORBIDDEN_FILES or n.endswith("/.env")]
    assert not found, f"不可進 repo 的檔案：{found}"


def test_no_secret_patterns():
    found = []
    for name in repo_files():
        text = read_text(name)
        if text is None:
            continue
        for label, pattern in SECRET_PATTERNS.items():
            if pattern.search(text):
                found.append(f"{name}：{label}")
    assert not found, f"疑似帳密或金鑰：{found}"


def test_no_email_addresses():
    found = []
    for name in repo_files():
        if name.startswith(EMAIL_ALLOWED_PREFIXES):
            continue
        text = read_text(name)
        if text is None:
            continue
        for m in EMAIL_RE.finditer(text):
            found.append(f"{name}：{m.group(0)}")
    assert not found, f"不可出現 email 位址：{found}"
