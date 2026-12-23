"""檢查 site/（之後打包成 G05/）是否符合課程指引第 10、14 章與教師 2026-12-19 公告的網站規定。

開發期間，python/tests/pending_links.txt 列出的檔案可以暫時不存在；
設定環境變數 FPA_RELEASE=1 時（交件前），任何缺檔都算失敗。
"""
import os
import re
import shutil
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

import pytest

from conftest import SITE_ROOT

RELEASE = os.environ.get("FPA_RELEASE") == "1"
NAME_RE = re.compile(r"^[A-Za-z0-9_]+\.[A-Za-z0-9]+$")
DIR_RE = re.compile(r"^[A-Za-z0-9_]+$")
ALLOWED_EXTERNAL = (
    "https://github.com/wendy437/forest-probability-academy",
    "https://drive.google.com/",
)
FORBIDDEN_JS = ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "document.cookie"]
HOME_CARDS = ["card-summary", "card-members", "card-demo", "card-media",
              "card-code", "card-history", "card-ai", "card-license"]
REQUIRED_PAGES = ["index.htm", "game.htm", "summary.htm"]
RELEASE_ONLY_PAGES = ["docs/rubric.htm"]
GROUP = "G05"          # 2026-12-18 由 G07 改為 G05
OLD_GROUP = "G07"
# 交件檔案：教師 2026-12-19 公告，影片 MP4、報告、簡報與附件都要放進成果包並有本地連結
DELIVERABLES = [
    "report/G05_Report.pdf", "report/G05_Report.docx",
    "slides/G05_Slides.pdf", "slides/G05_Slides.pptx",
    "media/G05_Video.mp4", "media/G05_Subtitles.srt", "media/G05_Transcript.pdf",
]
VIDEO_PAGE = "media/G05_Video_Link.htm"
VIDEO_FILE = "media/G05_Video.mp4"
SUBTITLE_VTT = "media/G05_Subtitles.vtt"   # 由 build_site.py 從 srt 轉出，給播放器用
CSS_URL_RE = re.compile(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)")


def pending_links():
    path = Path(__file__).with_name("pending_links.txt")
    lines = path.read_text(encoding="utf-8").splitlines()
    return {ln.strip() for ln in lines if ln.strip() and not ln.startswith("#")}


class PageParser(HTMLParser):
    """收集頁面中的參照、圖片 alt、id、meta 與內嵌 script。"""

    def __init__(self):
        super().__init__()
        self.refs = []          # (標籤, 屬性, 值)
        self.imgs_missing_alt = []
        self.ids = set()
        self.meta_charset = False
        self.meta_viewport = False
        self.form_actions = []
        self.inline_scripts = []
        self._in_script = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        for attr in ("href", "src"):
            if attr in a and a[attr] is not None:
                self.refs.append((tag, attr, a[attr].strip()))
        if tag == "img" and not (a.get("alt") or "").strip():
            self.imgs_missing_alt.append(a.get("src"))
        if tag == "meta":
            if (a.get("charset") or "").lower() == "utf-8":
                self.meta_charset = True
            if (a.get("name") or "").lower() == "viewport":
                self.meta_viewport = True
        if tag == "form" and "action" in a:
            self.form_actions.append(a["action"])
        if tag == "script" and "src" not in a:
            self._in_script = True
        if "style" in a and a["style"]:
            for u in CSS_URL_RE.findall(a["style"]):
                self.refs.append((tag, "style-url", u.strip()))

    def handle_endtag(self, tag):
        if tag == "script":
            self._in_script = False

    def handle_data(self, data):
        if self._in_script:
            self.inline_scripts.append(data)


def site_files(root):
    return [p for p in root.rglob("*") if p.is_file()]


def parse(path):
    parser = PageParser()
    parser.feed(path.read_text(encoding="utf-8"))
    return parser


def check_refs(root):
    """回傳所有不合格的參照（字串清單）。"""
    problems = []
    pending = set() if RELEASE else pending_links()
    for page in root.rglob("*.htm"):
        refs = parse(page).refs
        for tag, attr, value in refs:
            problems += check_one_ref(root, page, tag, attr, value, pending)
    for css in root.rglob("*.css"):
        for value in CSS_URL_RE.findall(css.read_text(encoding="utf-8")):
            problems += check_one_ref(root, css, "css", "url", value.strip(), pending)
    return problems


# 交件打包時才由 make_package.py 放進 dist/G05/ 的檔案（ZIP 不能包含自己），site/ 裡不存在是正常的；
# 打包後檔案是否真的在 dist/G05/ 由 test_package.py 檢查
PACKAGED_LATER = {"115-1_StatSoft_G05_Final_v1.zip", "G05_manifest.csv"}


def check_one_ref(root, page, tag, attr, value, pending):
    where = f"{page.relative_to(root).as_posix()} <{tag} {attr}={value!r}>"
    if value.startswith("#") or value == "":
        return []
    scheme = urlparse(value).scheme.lower()
    if scheme in ("http", "https"):
        if tag == "a" and attr == "href" and value.startswith(ALLOWED_EXTERNAL):
            return []
        return [f"不允許的外部參照：{where}"]
    if scheme:  # javascript:、mailto:、data: 等
        return [f"不允許的連結類型：{where}"]
    if value.startswith("/") or re.match(r"^[A-Za-z]:\\", value):
        return [f"絕對路徑：{where}"]
    target = (page.parent / unquote(value.split("#")[0].split("?")[0])).resolve()
    try:
        rel = target.relative_to(root.resolve()).as_posix()
    except ValueError:
        return [f"指向 site/ 以外：{where}"]
    if not target.exists() and rel not in pending and rel not in PACKAGED_LATER:
        return [f"連結目標不存在：{where}"]
    return []


def test_required_pages_exist():
    pages = REQUIRED_PAGES + (RELEASE_ONLY_PAGES if RELEASE else [])
    missing = [p for p in pages if not (SITE_ROOT / p).is_file()]
    assert not missing, f"缺少必要頁面：{missing}"


def test_index_is_lowercase():
    names = [p.name for p in SITE_ROOT.iterdir()]
    assert "index.htm" in names
    assert not any(n.lower() == "index.htm" and n != "index.htm" for n in names)


def test_file_and_folder_names():
    bad = []
    for p in SITE_ROOT.rglob("*"):
        ok = NAME_RE.match(p.name) if p.is_file() else DIR_RE.match(p.name)
        if not ok:
            bad.append(p.relative_to(SITE_ROOT).as_posix())
    assert not bad, f"檔名或資料夾名稱只能用英文、數字、底線：{bad}"


@pytest.mark.parametrize("page", sorted(SITE_ROOT.rglob("*.htm")), ids=lambda p: p.relative_to(SITE_ROOT).as_posix())
def test_page_encoding_and_meta(page):
    raw = page.read_bytes()
    raw.decode("utf-8")  # 不是 UTF-8 會直接丟出錯誤
    parser = parse(page)
    assert parser.meta_charset, "缺少 <meta charset=\"UTF-8\">"
    assert parser.meta_viewport, "缺少 viewport 設定（手機版面）"
    assert not parser.imgs_missing_alt, f"<img> 缺少 alt 文字：{parser.imgs_missing_alt}"
    assert not parser.form_actions, "網站不可送出表單"


def test_all_refs_stay_inside_site():
    problems = check_refs(SITE_ROOT)
    assert not problems, "\n".join(problems)


def test_site_works_when_copied_alone(tmp_path):
    """模擬只上傳 site/：複製到暫存資料夾後，連結仍然有效。"""
    copy = tmp_path / "G05"
    shutil.copytree(SITE_ROOT, copy)
    problems = check_refs(copy)
    assert not problems, "\n".join(problems)


def test_no_network_or_cookie_in_scripts():
    found = []
    sources = [(p, p.read_text(encoding="utf-8")) for p in SITE_ROOT.rglob("*.js")]
    sources += [(p, "\n".join(parse(p).inline_scripts)) for p in SITE_ROOT.rglob("*.htm")]
    for path, text in sources:
        for word in FORBIDDEN_JS:
            if word in text:
                found.append(f"{path.relative_to(SITE_ROOT).as_posix()}：{word}")
    assert not found, f"網站不可發出網路請求或使用 cookie：{found}"


def test_home_has_eight_cards_and_rubric_link():
    parser = parse(SITE_ROOT / "index.htm")
    missing = [c for c in HOME_CARDS if c not in parser.ids]
    assert not missing, f"首頁缺少必備區塊：{missing}"
    hrefs = [v for (_, attr, v) in parser.refs if attr == "href"]
    assert "docs/rubric.htm" in hrefs, "首頁頁尾需連到評分項目對照表"
    assert "game.htm" in hrefs, "首頁需有「開始遊戲」連結"


# ---------------- 交件檔案與本地連結（教師 2026-12-19 公告） ----------------
def test_deliverables_exist_or_pending():
    """交件模式：所有交件檔都要在成果包裡。開發期間：缺的檔案必須列在 pending_links.txt。"""
    pending = set() if RELEASE else pending_links()
    missing = [f for f in DELIVERABLES + [SUBTITLE_VTT]
               if not (SITE_ROOT / f).is_file() and f not in pending]
    assert not missing, f"缺少交件檔案：{missing}"


def test_video_file_is_valid_mp4_when_present():
    """MP4 存在時（交件模式一定存在）要是真的 MP4：第 5–8 個位元組是 ftyp。"""
    path = SITE_ROOT / VIDEO_FILE
    if not path.exists():
        if RELEASE:
            pytest.fail(f"交件模式缺少 {VIDEO_FILE}")
        pytest.skip("開發期間影片尚未放入")
    with path.open("rb") as f:
        head = f.read(12)
    assert head[4:8] == b"ftyp", "不是有效的 MP4 檔"
    assert path.stat().st_size > 100_000, "MP4 檔案太小，可能放錯檔"


def test_home_links_every_deliverable_locally():
    """首頁「報告與媒體」要直接連到每個交件檔的本地路徑（不能只有雲端連結）。"""
    hrefs = {v for (_, attr, v) in parse(SITE_ROOT / "index.htm").refs if attr == "href"}
    missing = [f for f in DELIVERABLES + [VIDEO_PAGE] if f not in hrefs]
    assert not missing, f"首頁缺少本地連結：{missing}"


def test_video_page_plays_local_mp4():
    """影片頁要用 <video> 直接播放本地 MP4，並附字幕軌與下載連結。"""
    refs = parse(SITE_ROOT / VIDEO_PAGE).refs
    assert ("video", "src", "G05_Video.mp4") in refs, "影片頁沒有用 <video> 播放本地 MP4"
    assert ("track", "src", "G05_Subtitles.vtt") in refs, "影片頁沒有字幕軌"
    assert ("a", "href", "G05_Video.mp4") in refs, "影片頁沒有 MP4 下載連結"


def test_each_home_card_has_local_link():
    """證據以成果包內的本地檔案為主：首頁每張卡片至少有一個本地連結，GitHub 只當補充。"""
    html = (SITE_ROOT / "index.htm").read_text(encoding="utf-8")
    chunks = re.split(r'<section class="card" id="', html)[1:]
    no_local = []
    for chunk in chunks:
        card_id = chunk.split('"', 1)[0]
        body = chunk.split("</section>", 1)[0]
        hrefs = re.findall(r'href="([^"]+)"', body)
        if not any(urlparse(h).scheme == "" for h in hrefs):
            no_local.append(card_id)
    assert len(chunks) == len(HOME_CARDS)
    assert not no_local, f"這些卡片沒有本地連結：{no_local}"


def test_mp4_is_not_tracked_by_git():
    """MP4 不進 git（.gitignore 排除），但交件時要放進成果包。"""
    git = shutil.which("git")
    if git is None:
        pytest.skip("沒有 git")
    result = subprocess.run([git, "check-ignore", "-q", "site/media/G05_Video.mp4"],
                            cwd=SITE_ROOT.parent, capture_output=True)
    assert result.returncode == 0, "site/media/*.mp4 沒有被 .gitignore 排除"


# site/docs/ 與 site/repro/ 是 docs、程式的轉檔或複本：歷史紀錄保留當時原文（PLAN 11.5），
# 所以只檢查檔名，不檢查內容。
HISTORY_DIRS = ("docs", "repro")


def _is_history_copy(p):
    return p.relative_to(SITE_ROOT).parts[0] in HISTORY_DIRS


def test_no_old_group_id_in_site():
    """2026-12-18 組別改為 G05：網站檔名與內容不可再出現 G07（歷史紀錄的轉檔除外）。"""
    bad = []
    for p in SITE_ROOT.rglob("*"):
        if OLD_GROUP in p.name:
            bad.append(p.relative_to(SITE_ROOT).as_posix())
        elif _is_history_copy(p):
            continue
        elif p.suffix in (".htm", ".js", ".css", ".txt") and OLD_GROUP in p.read_text(encoding="utf-8"):
            bad.append(p.relative_to(SITE_ROOT).as_posix() + "（內容）")
    assert not bad, f"仍有舊組別代號：{bad}"
    pending = pending_links()
    assert not [x for x in pending if OLD_GROUP in x]
    assert all(GROUP + "_" in f.rsplit("/", 1)[-1] for f in DELIVERABLES)


def test_level4_present():
    """第 4 關 2026-12-20 先刪除、三關完成後加回（meeting_notes ⑫）：四關都要能從選單與總結頁找到。"""
    assert (SITE_ROOT / "level4_bayes.htm").exists()
    assert 'href="level4_bayes.htm"' in (SITE_ROOT / "game.htm").read_text(encoding="utf-8")
    assert '"level4"' in (SITE_ROOT / "assets" / "js" / "summary.js").read_text(encoding="utf-8")
    assert 'id="rows-4"' in (SITE_ROOT / "about.htm").read_text(encoding="utf-8")
    assert "四關" in (SITE_ROOT / "index.htm").read_text(encoding="utf-8")
    for name in ("fox", "fox_happy", "fox_surprised", "alarm"):
        assert f"assets/img/{name}.png" in (SITE_ROOT / "level4_bayes.htm").read_text(encoding="utf-8") \
            + (SITE_ROOT / "assets" / "js" / "level4_bayes.js").read_text(encoding="utf-8"), name


# ---------------- 角色與道具圖（本人提供 PNG，同名覆蓋即生效） ----------------
CHARACTER_IMAGES = [
    "owl_teacher", "owl_explain", "owl_happy", "squirrel", "squirrel_happy", "squirrel_sad",
    "bear", "bear_happy", "bear_surprised", "fox", "fox_happy", "fox_surprised",
    "hole_closed", "hole_open", "acorn", "cake", "honey_jar", "alarm", "blackboard",
    "guest_rabbit", "guest_hedgehog", "guest_frog",
    "sticker_1", "sticker_2", "sticker_3", "sticker_4", "sticker_5", "sticker_6",
    "bg_forest", "title_banner",
]


@pytest.mark.parametrize("name", CHARACTER_IMAGES)
def test_character_image_is_png(name):
    """每張角色／道具圖都要是真正的 PNG（暫代圖或本人提供的正式圖）。"""
    path = SITE_ROOT / "assets" / "img" / f"{name}.png"
    assert path.is_file(), f"缺少 {path.name}"
    assert path.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n", f"{path.name} 不是 PNG 檔"


def test_pages_use_png_characters_not_old_svg():
    """網頁引用的角色圖改為 PNG 檔名；舊的 SVG 暫代圖不再被引用。"""
    used = [v for page in SITE_ROOT.rglob("*.htm") for (_, _, v) in parse(page).refs]
    assert not [v for v in used if v.endswith(".svg")], "仍有網頁引用 SVG 角色圖"


def test_old_svg_placeholders_deleted():
    """舊的 SVG 暫代圖已經本人同意刪除（2026-12-20），不應再出現。"""
    for name in ("owl_teacher.svg", "squirrel_lili.svg"):
        assert not (SITE_ROOT / "assets" / "img" / name).exists(), name


def test_every_character_image_is_used():
    """30 張角色／道具圖每一張都至少被一個網頁、JS 或 CSS 引用。"""
    text = "".join(p.read_text(encoding="utf-8") for pat in ("*.htm", "assets/js/*.js", "assets/css/*.css")
                   for p in SITE_ROOT.glob(pat) if p.name != "results_data.js")
    assert [n for n in CHARACTER_IMAGES if f"{n}.png" not in text] == []


def test_web_plan_hides_decision_section():
    """網站版 PLAN 不顯示第 11 節（與決策日誌重複），改放一行連到決策日誌；原始檔保留第 11 節。"""
    page = (SITE_ROOT / "docs" / "plan.htm").read_text(encoding="utf-8")
    assert "決策紀錄見" in page and 'href="meeting_notes.htm"' in page
    assert "11.1 第一輪決定" not in page and "11.5 第二輪調整" not in page
    assert "第 11.5 節" not in page and '修改內容見<a href="meeting_notes.htm">決策日誌</a>' in page
    src = (SITE_ROOT.parent / "docs" / "PLAN.md").read_text(encoding="utf-8")
    assert "### 11.1 第一輪決定" in src and "### 11.5 第二輪調整" in src and "修改內容見第 11.5 節" in src
