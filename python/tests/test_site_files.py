"""檢查 site/（之後打包成 G07/）是否符合課程指引第 10、14 章的網站規定。

開發期間，python/tests/pending_links.txt 列出的檔案可以暫時不存在；
設定環境變數 FPA_RELEASE=1 時（交件前），任何缺檔都算失敗。
"""
import os
import re
import shutil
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
    if not target.exists() and rel not in pending:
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
    copy = tmp_path / "G07"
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
