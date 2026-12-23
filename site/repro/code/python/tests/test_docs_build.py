"""文件轉網頁（forest_prob.docs_html、build_site.build_docs）與對話紀錄匯出的測試。"""
import json
import re

import pytest

import build_site
import export_transcript
from conftest import REPO_ROOT
from forest_prob import docs_html

SITE = REPO_ROOT / "site"
AT = "@"   # 測試用的假 email 在執行時才組起來，避免 test_no_secrets 誤判本檔


# ---------------- 安全過濾 ----------------
@pytest.mark.parametrize("dangerous, banned", [
    ("<script>alert(1)</script>", "alert"),
    ('<p onclick="alert(1)">文字</p>', "onclick"),
    ('<a href="javascript:alert(1)">點我</a>', "javascript"),
    ('<iframe src="https://example.com"></iframe>', "iframe"),
    ('<img src="x.png" onerror="alert(1)">', "onerror"),
    ('<p style="color:red">文字</p>', "style"),
    ("<!-- 秘密註解 -->", "秘密註解"),
    ('<form action="x"><input></form>', "form"),
])
def test_sanitizer_removes_dangerous_html(dangerous, banned):
    out = docs_html.sanitize(dangerous)
    assert banned not in out


def test_sanitizer_keeps_document_structure():
    md = "# 標題\n\n| a | b |\n|:-:|---|\n| 1 | 2 |\n\n```python\nx = 1 < 2\n```\n\n- 項目 **粗體**"
    out = docs_html.sanitize(docs_html.markdown_to_html(md))
    for piece in ("<h1", "<table>", "<th style=\"text-align: center;\">", "<pre>",
                  "x = 1 &lt; 2", "<li>", "<strong>粗體</strong>"):
        assert piece in out, piece


def test_text_is_escaped():
    out = docs_html.sanitize("<p>&lt;script&gt;不是程式&lt;/script&gt;</p>")
    assert "<script>" not in out and "&lt;script&gt;" in out


# ---------------- 連結改寫 ----------------
def make_map():
    return docs_html.LinkMap(
        pages={"docs/PLAN.md": "docs/plan.htm", "docs/ai.md": "docs/ai.htm",
               "README.md": "docs/readme.htm"},
        copied={"R/level1_monty.R": "repro/code/R/level1_monty.R"},
        copied_dirs={"R/output": "repro/data/index.htm"},
        repo_files={"docs/PLAN.md", "R/level1_monty.R", "python/tests/test_monty.py"})


@pytest.mark.parametrize("value, expected", [
    ("PLAN.md", "plan.htm"),
    ("PLAN.md#5-網站規劃", "plan.htm#5-網站規劃"),
    ("../README.md", "readme.htm"),
    ("../R/level1_monty.R", "../repro/code/R/level1_monty.R"),
    ("../R/output/", "../repro/data/index.htm"),
    ("../python/tests/test_monty.py",
     docs_html.GITHUB_REPO + "/blob/main/python/tests/test_monty.py"),
    ("../python/tests/", docs_html.GITHUB_REPO + "/tree/main/python/tests"),
    ("#section", "#section"),
    ("mailto:someone" + AT + "example.com", None),
    ("../../outside.md", None),
])
def test_link_rewrite(value, expected):
    assert make_map().rewrite("docs/ai.md", "docs/ai.htm", value) == expected


def test_unallowed_external_link_becomes_text():
    out = docs_html.sanitize('<p><a href="https://example.com/x">說明</a></p>',
                             lambda tag, attr, v: v)
    assert "<a" not in out and "說明（https://example.com/x）" in out


def test_allowed_external_link_kept():
    url = docs_html.GITHUB_REPO + "/commits"
    out = docs_html.sanitize(f'<a href="{url}">歷史</a>', lambda tag, attr, v: v)
    assert f'href="{url}"' in out


def test_insert_placeholder():
    page = docs_html.convert("# 頁\n\n[[insert:fig]]\n\n文字", "docs/x.md", "docs/x.htm",
                             make_map(), inserts={"fig": "<svg><title>圖</title></svg>"})
    assert "<svg><title>圖</title></svg>" in page and "FPAINSERT" not in page
    with pytest.raises(KeyError):
        docs_html.convert("[[insert:none]]", "docs/x.md", "docs/x.htm", make_map())


def test_template_relative_root():
    page = docs_html.render_page("T", "<p>x</p>", "docs/transcripts/a.htm", "src.md")
    assert 'href="../../assets/css/style.css"' in page
    assert 'href="../../index.htm"' in page


# ---------------- 實際產生的網站文件 ----------------
def test_every_doc_page_generated():
    for src, out, group in build_site.DOC_PAGES:
        assert (SITE / out).exists(), out
        assert group in build_site.DOC_GROUPS
    assert (SITE / "docs" / "index.htm").exists()


def test_private_todo_not_published():
    assert not list(SITE.rglob("todo_for_me*"))
    assert "docs/todo_for_me.md" not in {src for src, _, _ in build_site.DOC_PAGES}
    # 文件中可以提到 todo_for_me.md，但網站內不可有它的頁面或本地連結
    for page in (SITE / "docs").rglob("*.htm"):
        for href in re.findall(r'href="([^"]+)"', page.read_text(encoding="utf-8")):
            assert href.startswith("http") or "todo_for_me" not in href, (page.name, href)


def test_requirements_checklist_not_published():
    """課程要求對照表只留在 repo（docs/requirements_checklist.md），不放上網站。"""
    assert (build_site.REPO_ROOT / "docs" / "requirements_checklist.md").exists()
    assert not list(SITE.rglob("requirements_checklist*"))
    assert "docs/requirements_checklist.md" not in {src for src, _, _ in build_site.DOC_PAGES}
    for page in SITE.rglob("*.htm"):
        for href in re.findall(r'href="([^"]+)"', page.read_text(encoding="utf-8")):
            assert href.startswith("http") or "requirements_checklist" not in href, (page.name, href)


def test_stage0_transcript_not_published():
    """階段 0 逐字稿只留在 repo，網站上的連結一律指向 GitHub 原始檔。"""
    assert (build_site.REPO_ROOT / "docs" / "transcripts" / "stage0_planning.md").exists()
    assert not list(SITE.rglob("stage0_planning*"))
    gh = "https://github.com/wendy437/forest-probability-academy/blob/main/docs/transcripts/stage0_planning.md"
    found = 0
    for page in SITE.rglob("*.htm"):
        for href in re.findall(r'href="([^"]+)"', page.read_text(encoding="utf-8")):
            if "stage0_planning" in href:
                assert href == gh, (page.name, href)
                found += 1
    assert found >= 1


def test_homepage_has_no_internal_todo_text():
    text = (SITE / "index.htm").read_text(encoding="utf-8")
    assert "todo_for_me" not in text and "待辦" not in text
    assert "決策日誌（自" not in text


def test_generated_docs_have_no_scripts_or_leftover_tokens():
    for page in list((SITE / "docs").rglob("*.htm")) + [SITE / "repro" / "reproduce.htm"]:
        text = page.read_text(encoding="utf-8")
        assert "<script" not in text.lower(), page.name
        assert "FPAINSERT" not in text and "[[insert:" not in text, page.name


def test_generated_docs_link_to_htm_not_md():
    bad = []
    for page in (SITE / "docs").rglob("*.htm"):
        for href in re.findall(r'href="([^"]+)"', page.read_text(encoding="utf-8")):
            if href.startswith("http"):
                continue
            if href.split("#")[0].endswith(".md"):
                bad.append(f"{page.name}: {href}")
    assert not bad, bad


def test_transcripts_are_redacted():
    for page in (SITE / "docs" / "transcripts").glob("*.htm"):
        text = page.read_text(encoding="utf-8")
        assert not re.search(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}", text), page.name
        assert not re.search(r"\bcarol\b", text, flags=re.IGNORECASE), page.name
        assert "Users\\" not in text and "/c/Users/" not in text, page.name


def test_reproduce_page_has_version_placeholder_and_local_links():
    text = (SITE / "repro" / "reproduce.htm").read_text(encoding="utf-8")
    assert 'id="build-version"' in text
    assert 'href="data/index.htm"' in text and 'href="code/index.htm"' in text
    assert 'href="code/R/renv.lock"' in text


def test_repro_copies_match_repo():
    import hashlib
    for rel in ("R/level1_monty.R", "python/forest_prob/coupon.py"):
        copy = SITE / "repro" / "code" / rel
        assert hashlib.sha256(copy.read_bytes()).digest() == \
            hashlib.sha256((REPO_ROOT / rel).read_bytes()).digest()
    for name in ("level1_monty.csv", "level2_birthday.csv", "level3_coupon.csv"):
        assert (SITE / "repro" / "data" / name).read_bytes() == (REPO_ROOT / "R" / "output" / name).read_bytes()
    assert (SITE / "repro" / "data" / "cross_validation.csv").exists()


# ---------------- 對話紀錄匯出 ----------------
def _jsonl(tmp_path, entries):
    path = tmp_path / "s.jsonl"
    path.write_text("\n".join(json.dumps(e, ensure_ascii=False) for e in entries), encoding="utf-8")
    return path


def _user(text, **extra):
    return {"type": "user", "message": {"content": text}, **extra}


def _ai(text):
    return {"type": "assistant", "message": {"content": [
        {"type": "thinking", "thinking": "隱藏思考"}, {"type": "text", "text": text}]}}


def test_export_since_until_and_redaction(tmp_path):
    path = _jsonl(tmp_path, [
        _user("第一則"), _ai("回覆一"),
        _user("開始點 我的信箱 a.b" + AT + "example.com，路徑 C:\\Users\\carol\\x"), _ai("回覆二"),
        _user("This session is being continued from a previous conversation ... 前文摘要內容XYZ"),
        _user("停止點"), _ai("回覆三"),
    ])
    lines, stopped = export_transcript.export(path, until="停止點", since="開始點")
    text = "\n".join(lines)
    assert stopped
    assert "第一則" not in text and "回覆三" not in text
    assert "[已刪除 email]" in text and "carol" not in text
    assert "隱藏思考" not in text
    assert "前文摘要內容XYZ" not in text and "系統訊息" in text


def test_export_compact_summary_flag(tmp_path):
    path = _jsonl(tmp_path, [_user("任何摘要文字", isCompactSummary=True)])
    lines, _ = export_transcript.export(path)
    assert lines == ["---\n\n" + export_transcript.COMPACT_NOTE]
