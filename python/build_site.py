"""把 R 的結果接到網站（site/）。

用法（在 repo 根目錄）：
    .venv/Scripts/python.exe python/build_site.py

會做的事：
1. 先對每個已完成的關卡跑交叉驗證（forest_prob.validate）；
   任何一關失敗就停止，不產生網站資料（sim-validation skill 的規定）。
2. 把 R/figures/levelX_*.png 複製成 site/assets/img/r_levelX_*.png。
3. 產生 site/assets/js/results_data.js（網站不能用 fetch 讀 csv，
   所以把 R 結果寫成一個 JavaScript 物件 window.FPA_RESULTS）。
4. 如果 site/media/G05_Subtitles.srt 存在，轉成 G05_Subtitles.vtt
   （瀏覽器的 <video><track> 只能讀 WebVTT 格式；srt 保留給下載）。
5. 把程式與資料複製到 site/repro/code/、site/repro/data/（成果包內就能看到，不必連 GitHub）。
6. 把 docs/ 等 Markdown 文件轉成 site/docs/*.htm（forest_prob.docs_html：白名單過濾、
   改寫連結、套用頁面樣板），並產生文件總覽 docs/index.htm 與重現說明 repro/reproduce.htm。
   本人的內部清單（PRIVATE_DOCS）與課程要求對照表（docs/requirements_checklist.md）不轉成網頁。
"""
import datetime
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from forest_prob import docs_html, validate  # noqa: E402

REPO_ROOT = HERE.parent
R_ROOT = REPO_ROOT / "R"
SITE_ROOT = REPO_ROOT / "site"
IMG_DIR = SITE_ROOT / "assets" / "img"
RESULTS_JS = SITE_ROOT / "assets" / "js" / "results_data.js"
SUBTITLE_SRT = SITE_ROOT / "media" / "G05_Subtitles.srt"
SUBTITLE_VTT = SITE_ROOT / "media" / "G05_Subtitles.vtt"
SRT_TIME = re.compile(r"(\d{2}:\d{2}:\d{2}),(\d{3})")
DOCS_OUT = SITE_ROOT / "docs"
REPRO_OUT = SITE_ROOT / "repro"

# 轉成網頁的文件：（repo 路徑, 網站路徑, 分組）。不在清單中的文件不會轉成網頁。
DOC_PAGES = [
    ("docs/proposal.md", "docs/proposal.htm", "專題規劃"),
    ("docs/PLAN.md", "docs/plan.htm", "專題規劃"),
    ("docs/rubric.md", "docs/rubric.htm", "專題規劃"),
    ("docs/roles.md", "docs/roles.htm", "合作歷程"),
    ("docs/meeting_notes.md", "docs/meeting_notes.htm", "合作歷程"),
    ("CHANGELOG.md", "docs/changelog.htm", "合作歷程"),
    ("README.md", "docs/readme.htm", "程式與資料"),
    ("docs/data_notes.md", "docs/data_notes.htm", "程式與資料"),
    ("docs/test_report.md", "docs/test_report.htm", "程式與資料"),
    ("docs/rerun_log.md", "docs/rerun_log.htm", "程式與資料"),
    ("docs/final_check.md", "docs/final_check.htm", "程式與資料"),
    ("docs/reproduce.md", "repro/reproduce.htm", "程式與資料"),
    ("docs/ai.md", "docs/ai.htm", "AI 協作"),
    ("docs/ai_log.md", "docs/ai_log.htm", "AI 協作"),
    ("docs/agent_workflow.md", "docs/agent_workflow.htm", "AI 協作"),
    ("docs/skill_usage.md", "docs/skill_usage.htm", "AI 協作"),
    (".claude/skills/sim-validation/SKILL.md", "docs/skill_sim_validation.htm", "AI 協作"),
    ("docs/vibe_coding.md", "docs/vibe_coding.htm", "AI 協作"),
    ("docs/prompt_quality.md", "docs/prompt_quality.htm", "AI 協作"),
    ("docs/debug_log.md", "docs/debug_log.htm", "AI 協作"),
    ("AIReview/summary.md", "docs/aireview_summary.htm", "AI 協作"),
    ("AIReview/review_claude_chat.md", "docs/review_claude_chat.htm", "AI 協作"),
    ("docs/transcripts/stage0_planning.md", "docs/transcripts/stage0_planning.htm", "AI 協作"),
    ("docs/transcripts/stage1_development.md", "docs/transcripts/stage1_development.htm", "AI 協作"),
    ("docs/user_testing.md", "docs/user_testing.htm", "試用"),
    ("docs/consent_notice.md", "docs/consent_notice.htm", "試用"),
    ("docs/licenses.md", "docs/licenses.htm", "公開與引用"),
]
DOC_GROUPS = ["專題規劃", "合作歷程", "程式與資料", "AI 協作", "試用", "公開與引用"]
# 網站版要省略的段落（原始檔保留不動）：{原始檔: (從這個標題開始到檔尾, 改放的文字)}
WEB_TAILS = {"docs/PLAN.md": ("## 11. 決定紀錄", "## 11. 決定紀錄\n\n決策紀錄見[決策日誌](meeting_notes.md)。\n")}
# 網站版要換掉的句子（原始檔保留不動）：{原始檔: [(原句, 網站版句子)]}
WEB_REPLACE = {"docs/PLAN.md": [("修改內容見第 11.5 節", "修改內容見[決策日誌](meeting_notes.md)")]}
PRIVATE_DOCS = {"docs/todo_for_me.md", "docs/requirements_checklist.md"}   # 本人內部使用，不轉成網頁

# 複製進成果包的程式（repo 路徑樣式）與資料
REPRO_CODE_GLOBS = ["R/*.R", "R/tools/*.R", "R/renv.lock", "R/forest_probability.Rproj",
                    "python/*.py", "python/forest_prob/*.py", "python/requirements.txt",
                    "python/tests/*.py", "python/tests/pending_links.txt",
                    "python/tests/js/*.js", "python/tests/fixtures/*", "pytest.ini"]
# 開發用、需要本機 Edge 的真瀏覽器測試（用本機除錯連線操作瀏覽器）不放進網站成果包，只留在 repo
REPRO_CODE_SKIP = {"python/tests/js/browser_sliders.js"}
REPRO_DATA_GLOBS = ["R/output/*.csv", "R/output/session_info.txt", "python/output/cross_validation.csv"]
SVG_INSERTS = {"ai_workflow": "docs/img/ai_workflow.svg", "pipeline": "docs/img/pipeline.svg"}
VERSION_PLACEHOLDER = ('<p id="build-version" class="pending">開發版：交件版本標籤與 commit SHA '
                       '由 python/make_package.py 打包時寫入。</p>')


def sha256(path):
    """檔案的 SHA-256（寫進網站，方便核對網站數字來自哪一版 csv）。"""
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def level_data(level, report):
    """整理一關要給網站用的資料。"""
    files = validate.LEVEL_FILES[level]
    rows = []
    for row, comp in zip(report["rows"], report["comparisons"]):
        rows.append({
            "scenario": row["scenario"], "n": row["n"], "k": row["k"], "d": row["d"],
            "n_sim": row["n_sim"], "estimate": row["estimate"], "se": row["se"],
            "ci_low": row["ci_low"], "ci_high": row["ci_high"],
            "theory": row["theory"],
            "python_fraction": comp["python_fraction"],
            "pass_4se": comp["pass_4se"],
        })
    figures = {}
    for name in files["figures"]:
        target = "r_" + name
        shutil.copyfile(R_ROOT / "figures" / name, IMG_DIR / target)
        figures[name.replace(f"level{level}_", "").replace(".png", "")] = "assets/img/" + target
    rate, _ = report["coverage"]
    return {
        "rows": rows,
        "coverage": {"rate": rate, "n_sim": 1000, "n_rep": 1000},
        "figures": figures,
        "csv": "R/output/" + files["csv"],
        "csv_sha256": sha256(R_ROOT / "output" / files["csv"]),
    }


def srt_to_vtt(text):
    """把 SRT 字幕文字轉成 WebVTT：加上 WEBVTT 標頭、時間的逗號改成句點。"""
    text = text.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n").strip()
    if not text:
        raise ValueError("字幕檔是空的")
    if not SRT_TIME.search(text):
        raise ValueError("看不到 SRT 時間格式（00:00:01,000 --> 00:00:03,000）")
    return "WEBVTT\n\n" + SRT_TIME.sub(r"\1.\2", text) + "\n"


def build_subtitles():
    """有 srt 就轉出 vtt；沒有就略過（影片與字幕由本人製作）。回傳是否有轉檔。"""
    if not SUBTITLE_SRT.exists():
        return False
    vtt = srt_to_vtt(SUBTITLE_SRT.read_text(encoding="utf-8"))
    SUBTITLE_VTT.write_text(vtt, encoding="utf-8", newline="\n")
    return True


def build(levels=None):
    """主程式：驗證 → 複製圖 → 寫 results_data.js。回傳寫出的資料。"""
    levels = levels or sorted(validate.LEVEL_FILES)
    reports = {}
    for level in levels:
        report = validate.validate_level(level, R_ROOT)
        if not report["ok"]:
            raise validate.ValidationError(
                f"第 {level} 關交叉驗證沒有通過，停止產生網站資料。"
                f"請先執行 python/cross_validate.py --level {level} 查看原因。")
        reports[level] = report
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    data = {
        "generated": datetime.date.today().isoformat(),
        "seed": validate.SEED,
        "source": "本組 R 模擬（R/run_all.R），Python 精確值交叉驗證",
        "levels": {str(lv): level_data(lv, rep) for lv, rep in reports.items()},
    }
    text = ("/* results_data.js：由 python/build_site.py 自動產生，請勿手動修改。\n"
            "   內容是 R 模擬結果與 Python 精確值；網站不連網，所以用這個檔案代替讀取 csv。 */\n"
            "window.FPA_RESULTS = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    RESULTS_JS.write_text(text, encoding="utf-8", newline="\n")
    return data


# ---------------- 程式與資料複製到 site/repro/ ----------------
def _matches(globs):
    files = []
    for pattern in globs:
        files += [p for p in sorted(REPO_ROOT.glob(pattern)) if p.is_file()]
    return files


def _tracked_names():
    """git 追蹤中的檔案（避免把本機暫存檔複製進成果包）；不在 git repo 時回傳 None。"""
    import subprocess
    try:
        out = subprocess.run(["git", "ls-files"], cwd=REPO_ROOT, capture_output=True,
                             text=True, encoding="utf-8", check=True).stdout
    except (OSError, subprocess.CalledProcessError):
        return None
    return set(out.splitlines())


def copy_repro():
    """複製程式與資料，回傳 {repo 路徑: 網站路徑}。每次重建，避免留下舊檔。"""
    tracked = _tracked_names()
    mapping = {}
    for sub, globs, keep_tree in (("code", REPRO_CODE_GLOBS, True), ("data", REPRO_DATA_GLOBS, False)):
        out_dir = REPRO_OUT / sub
        if out_dir.exists():
            shutil.rmtree(out_dir)
        for src in _matches(globs):
            rel = src.relative_to(REPO_ROOT).as_posix()
            if tracked is not None and rel not in tracked:
                continue
            if rel in REPRO_CODE_SKIP:
                continue
            target = f"repro/{sub}/" + (rel if keep_tree else src.name)
            (SITE_ROOT / target).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, SITE_ROOT / target)
            mapping[rel] = target
    shutil.copyfile(REPO_ROOT / "LICENSE", REPRO_OUT / "code" / "LICENSE.txt")
    mapping["LICENSE"] = "repro/code/LICENSE.txt"
    return mapping


def _list_page(title, intro, rows, out_site_path):
    """產生一個簡單的檔案清單頁（rows：[(連結, 顯示文字, 說明)]）。"""
    import html as _html
    items = "".join(f'<tr><td><a href="{_html.escape(href)}">{_html.escape(text)}</a></td>'
                    f"<td>{_html.escape(note)}</td></tr>" for href, text, note in rows)
    body = (f"<h1>{_html.escape(title)}</h1>\n<p>{intro}</p>\n"
            f'<div class="table-scroll"><table><thead><tr><th scope="col">檔案</th>'
            f'<th scope="col">說明</th></tr></thead><tbody>{items}</tbody></table></div>')
    text = docs_html.render_page(title, body, out_site_path, "（由 build_site.py 產生的清單）")
    (SITE_ROOT / out_site_path).write_text(text, encoding="utf-8", newline="\n")


def repro_index_pages(mapping):
    data_rows, code_rows = [], []
    for rel, target in sorted(mapping.items()):
        href = target.split("/", 2)[2]          # 相對於 repro/code/ 或 repro/data/
        size = (SITE_ROOT / target).stat().st_size
        note = f"{size:,} bytes；SHA-256 {sha256(SITE_ROOT / target)[:16]}…"
        (data_rows if target.startswith("repro/data/") else code_rows).append((href, rel, note))
    _list_page("成果包內附的資料", "R 模擬結果、涵蓋率、執行環境與交叉驗證結果；欄位定義見 "
               '<a href="../../docs/data_notes.htm">資料說明</a>。', data_rows, "repro/data/index.htm")
    _list_page("成果包內附的程式", "R、Python 與測試程式，資料夾結構和 repo 相同；重跑步驟見 "
               '<a href="../reproduce.htm">重現說明</a>。', code_rows, "repro/code/index.htm")


# ---------------- 文件轉網頁 ----------------
def web_text(src, text):
    """網站版的文字：依 WEB_REPLACE 換句子，再依 WEB_TAILS 把指定標題之後的段落換成一行連結。"""
    text = text.replace("\r\n", "\n")
    for old, new in WEB_REPLACE.get(src, []):
        assert text.count(old) == 1, f"{src} 找不到或不只一處：{old}"
        text = text.replace(old, new)
    if src not in WEB_TAILS:
        return text
    head, replacement = WEB_TAILS[src]
    assert text.count("\n" + head + "\n") == 1, f"{src} 找不到標題 {head}"
    return text[:text.index("\n" + head + "\n") + 1] + replacement


def build_docs(repro_map):
    """把 DOC_PAGES 轉成網頁，回傳產生的網站路徑清單。"""
    pages = {src: out for src, out, _ in DOC_PAGES}
    missing = [src for src in pages if not (REPO_ROOT / src).exists()]
    if missing:
        raise FileNotFoundError(f"找不到要轉檔的文件：{missing}")
    if PRIVATE_DOCS & set(pages):
        raise ValueError("不公開的文件不可轉成網頁")
    figures = {f"R/figures/{p.name}": f"assets/img/r_{p.name}" for p in (R_ROOT / "figures").glob("*.png")}
    copied = dict(repro_map)
    copied.update(figures)
    copied_dirs = {"R/output": "repro/data/index.htm", "python/output": "repro/data/index.htm",
                   "R": "repro/code/index.htm", "python": "repro/code/index.htm"}
    tracked = _tracked_names()
    link_map = docs_html.LinkMap(pages, copied, copied_dirs, repo_files=tracked)
    inserts = {key: _svg_inline(path) for key, path in SVG_INSERTS.items()}
    inserts["version"] = VERSION_PLACEHOLDER
    if DOCS_OUT.exists():
        shutil.rmtree(DOCS_OUT)
    written = []
    for src, out, _ in DOC_PAGES:
        text = (REPO_ROOT / src).read_text(encoding="utf-8")
        text = web_text(src, text)
        page = docs_html.convert(text, src, out, link_map, inserts=inserts)
        (SITE_ROOT / out).parent.mkdir(parents=True, exist_ok=True)
        (SITE_ROOT / out).write_text(page, encoding="utf-8", newline="\n")
        written.append(out)
    docs_index()
    written.append("docs/index.htm")
    return written


def _svg_inline(path):
    """本組自己畫的 SVG：去掉固定寬高，改成隨螢幕縮放。"""
    svg = (REPO_ROOT / path).read_text(encoding="utf-8").strip()
    return '<figure class="flowchart">' + re.sub(r'\swidth="\d+" height="\d+"', ' class="flow-svg"', svg, count=1) + "</figure>"


def docs_index():
    """文件總覽頁：依分組列出所有公開文件。"""
    import html as _html
    parts = ["<h1>文件總覽</h1>", "<p>本專題所有公開文件的網頁版（原始檔是 repo 中的 Markdown）。"
             "受限文件（個人反思、試用者同意書）不公開，列在 manifest 中。</p>"]
    for group in DOC_GROUPS:
        parts.append(f"<h2>{_html.escape(group)}</h2><ul>")
        for src, out, g in DOC_PAGES:
            if g != group:
                continue
            title = docs_html.first_heading((REPO_ROOT / src).read_text(encoding="utf-8"), src)
            href = "../" + out if not out.startswith("docs/") else out[len("docs/"):]
            parts.append(f'<li><a href="{_html.escape(href)}">{_html.escape(title)}</a>'
                         f"（<code>{_html.escape(src)}</code>）</li>")
        parts.append("</ul>")
    parts.append('<h2>其他</h2><ul><li><a href="../about.htm">方法與結果</a></li>'
                 '<li><a href="../repro/data/index.htm">成果包內附的資料</a></li>'
                 '<li><a href="../repro/code/index.htm">成果包內附的程式</a></li></ul>')
    text = docs_html.render_page("文件總覽", "\n".join(parts), "docs/index.htm", "（由 build_site.py 產生的清單）")
    (DOCS_OUT / "index.htm").write_text(text, encoding="utf-8", newline="\n")


def main():
    try:
        data = build()
    except validate.ValidationError as e:
        print(f"停止：{e}")
        return 1
    for lv, info in data["levels"].items():
        print(f"第 {lv} 關：{len(info['rows'])} 列結果、圖 {list(info['figures'].values())}、"
              f"csv SHA-256 {info['csv_sha256'][:12]}…")
    print(f"已寫出 {RESULTS_JS.relative_to(REPO_ROOT).as_posix()}")
    try:
        converted = build_subtitles()
    except ValueError as e:
        print(f"停止：字幕檔有問題：{e}")
        return 1
    print("字幕：已轉出 G05_Subtitles.vtt" if converted else "字幕：尚未放入 G05_Subtitles.srt，略過")
    repro_map = copy_repro()
    repro_index_pages(repro_map)
    print(f"程式與資料：複製 {len(repro_map)} 個檔案到 site/repro/")
    written = build_docs(repro_map)
    print(f"文件：轉出 {len(written)} 頁到 site/docs/、site/repro/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
