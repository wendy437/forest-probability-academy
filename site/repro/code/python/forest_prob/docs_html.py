"""把 Markdown 文件轉成網站用的 .htm（build_site.py 使用）。

步驟：
1. markdown 套件轉成 HTML（表格、程式碼區塊、標題錨點）；
2. 安全過濾（白名單）：只留下文件需要的標籤與屬性，刪掉 <script>、事件屬性、
   javascript: 連結等，避免文件裡的文字被瀏覽器當成程式執行；
3. 改寫連結：
   - 指向其他已轉檔文件的 .md → 對應的 .htm；
   - 指向已複製進網站的檔案（程式、資料）→ 網站內的相對路徑（本地檔案優先）；
   - 其他 repo 內的檔案 → GitHub 連結（補充）；
   - 允許清單以外的外部網址 → 改成純文字並列出網址（網站只連 GitHub 與雲端硬碟）；
4. 套上網站共用的頁面樣板。
"""
import html
import posixpath
import re
from html.parser import HTMLParser
from urllib.parse import unquote, urlparse

import markdown

GITHUB_REPO = "https://github.com/wendy437/forest-probability-academy"
ALLOWED_EXTERNAL = (GITHUB_REPO, "https://drive.google.com/")

ALLOWED_TAGS = {
    "p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "a", "strong", "em", "b", "i",
    "code", "pre", "blockquote", "table", "thead", "tbody", "tr", "th", "td", "hr", "br",
    "img", "del", "sup", "sub", "details", "summary", "span", "div", "caption",
}
VOID_TAGS = {"br", "hr", "img"}
DROP_WITH_CONTENT = {"script", "style", "iframe", "object", "embed", "form", "noscript", "template"}
ALLOWED_ATTRS = {
    "a": {"href", "title"},
    "img": {"src", "alt", "title"},
    "th": {"style", "colspan", "rowspan", "scope"},
    "td": {"style", "colspan", "rowspan"},
    "code": {"class"},
    "ol": {"start"},
}
HEADING_ID_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6"}
SAFE_STYLE = re.compile(r"^text-align:\s*(left|right|center);?$")
SAFE_CLASS = re.compile(r"^language-[A-Za-z0-9_+-]+$")
SAFE_ID = re.compile(r"^[A-Za-z0-9_\-\u3400-\u9fff\uff00-\uffef]+$")


def safe_link(tag, attr, value):
    """預設的連結規則：只接受相對路徑、#錨點與 http(s)，其他（javascript:、data: 等）刪除。"""
    scheme = urlparse(value.strip()).scheme.lower()
    return value if scheme in ("", "http", "https") else None


class Sanitizer(HTMLParser):
    """白名單過濾：輸出只含允許的標籤與屬性；文字一律重新跳脫。"""

    def __init__(self, rewrite_link=None):
        super().__init__(convert_charrefs=True)
        self.out = []
        user_rule = rewrite_link or (lambda tag, attr, value: value)
        # 先套用呼叫端的改寫，再過一次安全規則（呼叫端寫錯也不會放行 javascript:）
        self.rewrite_link = lambda tag, attr, value: (
            None if (v := user_rule(tag, attr, value)) is None else safe_link(tag, attr, v))
        self.drop_depth = 0
        self.open_tags = []
        self.unwrapped = []     # 被改成純文字的外部連結（每層 <a> 一筆：網址或 None）

    def handle_starttag(self, tag, attrs):
        if tag in DROP_WITH_CONTENT:
            self.drop_depth += 1
            return
        if self.drop_depth or tag not in ALLOWED_TAGS:
            return
        kept = []
        for name, value in attrs:
            value = value or ""
            if name == "id" and tag in HEADING_ID_TAGS and SAFE_ID.match(value):
                kept.append((name, value))
            elif name in ALLOWED_ATTRS.get(tag, ()):
                if name == "style" and not SAFE_STYLE.match(value.strip()):
                    continue
                if name == "class" and not SAFE_CLASS.match(value):
                    continue
                if name in ("href", "src"):
                    value = self.rewrite_link(tag, name, value)
                    if value is None:
                        continue
                kept.append((name, value))
        if tag == "a":
            href = dict(kept).get("href")
            external = href and urlparse(href).scheme in ("http", "https")
            if href is None or (external and not href.startswith(ALLOWED_EXTERNAL)):
                # 不允許的外部連結：只保留文字，結尾補上網址
                original = dict(attrs).get("href") or ""
                self.unwrapped.append(original if urlparse(original).scheme in ("http", "https") else "")
                self.open_tags.append("a-unwrapped")
                return
        if tag == "img" and "alt" not in dict(kept):
            kept.append(("alt", "文件插圖"))
        attr_text = "".join(f' {n}="{html.escape(v, quote=True)}"' for n, v in kept)
        self.out.append(f"<{tag}{attr_text}>")
        if tag not in VOID_TAGS:
            self.open_tags.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID_TAGS and self.open_tags and self.open_tags[-1] == tag:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in DROP_WITH_CONTENT:
            self.drop_depth = max(0, self.drop_depth - 1)
            return
        if self.drop_depth or tag not in ALLOWED_TAGS or tag in VOID_TAGS:
            return
        if tag == "a" and self.open_tags and self.open_tags[-1] == "a-unwrapped":
            self.open_tags.pop()
            url = self.unwrapped.pop()
            if url:
                self.out.append(f"（{html.escape(url)}）")
            return
        if tag in self.open_tags:
            while self.open_tags:
                t = self.open_tags.pop()
                if t == "a-unwrapped":
                    continue
                self.out.append(f"</{t}>")
                if t == tag:
                    break

    def handle_data(self, data):
        if not self.drop_depth:
            self.out.append(html.escape(data, quote=False))

    def handle_comment(self, data):
        pass   # 註解一律刪除

    def result(self):
        while self.open_tags:
            t = self.open_tags.pop()
            if t != "a-unwrapped":
                self.out.append(f"</{t}>")
        return "".join(self.out)


def sanitize(fragment, rewrite_link=None):
    s = Sanitizer(rewrite_link)
    s.feed(fragment)
    s.close()
    return s.result()


def markdown_to_html(text):
    md = markdown.Markdown(extensions=["tables", "fenced_code", "sane_lists", "toc"],
                           extension_configs={"toc": {"slugify": _slugify}})
    return md.convert(text)


def _slugify(value, separator):
    value = re.sub(r"<[^>]+>", "", value)
    value = re.sub(r"[^\w\u3400-\u9fff\-]+", separator, value).strip(separator)
    return value or "section"


class LinkMap:
    """repo 路徑 → 網站路徑的對照，以及改寫單一連結的規則。

    pages：{repo 路徑（posix）: 網站路徑}，例如 {"docs/PLAN.md": "docs/plan.htm"}
    copied：{repo 路徑: 網站路徑}，例如 {"R/level1_monty.R": "repro/code/R/level1_monty.R"}
    copied_dirs：{repo 資料夾: 網站裡列出該資料夾檔案的索引頁}，資料夾連結用
    """

    def __init__(self, pages, copied, copied_dirs=None, repo_files=None):
        self.pages = pages
        self.copied = copied
        self.copied_dirs = copied_dirs or {}
        self.repo_files = repo_files

    def _known(self, target):
        """target 是否為已知的網頁、複製檔、資料夾或 repo 內的檔案。"""
        t = target.rstrip("/")
        if target in self.pages or target in self.copied or t in self.copied_dirs:
            return True
        if self.repo_files is None:
            return False
        return t in self.repo_files or any(f.startswith(t + "/") for f in self.repo_files)

    def rewrite(self, src_repo_path, out_site_path, value):
        """回傳改寫後的連結；None 表示刪除這個屬性。"""
        value = value.strip()
        if not value or value.startswith("#"):
            return value
        parsed = urlparse(value)
        if parsed.scheme in ("http", "https"):
            return value
        if parsed.scheme:              # javascript:、mailto:、data: 等一律刪除
            return None
        path, _, frag = value.partition("#")
        path = unquote(path.split("?")[0])
        frag = ("#" + frag) if frag else ""
        if path.startswith("/"):
            target = path.lstrip("/")
        else:
            target = posixpath.normpath(posixpath.join(posixpath.dirname(src_repo_path), path))
        if target.startswith(".."):
            return None
        # 對話紀錄裡的路徑是以 repo 根目錄為準（例如 docs/PLAN.md）：相對路徑找不到時，改用根目錄路徑
        root_target = posixpath.normpath(path)
        if (not path.startswith("/") and target != root_target and not root_target.startswith("..")
                and not self._known(target) and self._known(root_target)):
            target = root_target
        out_dir = posixpath.dirname(out_site_path)
        for mapping in (self.pages, self.copied):
            if target in mapping:
                return posixpath.relpath(mapping[target], out_dir or ".") + frag
        if target.rstrip("/") in self.copied_dirs:
            return posixpath.relpath(self.copied_dirs[target.rstrip("/")], out_dir or ".") + frag
        kind = "tree" if (self.repo_files is not None and target not in self.repo_files) else "blob"
        return f"{GITHUB_REPO}/{kind}/main/{target}{frag}"


PAGE_TEMPLATE = """<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}｜森林機率學院</title>
<link rel="stylesheet" href="{root}assets/css/style.css">
</head>
<body>
<header class="site-header">
  <div class="wrap">
    <a href="{root}index.htm">森林機率學院</a>
    <nav><a href="{root}game.htm">關卡</a><a href="{root}docs/index.htm">文件</a><a href="{root}summary.htm">總結</a></nav>
  </div>
</header>

<main class="wrap doc-page">
<p class="doc-source">原始檔：<code>{source}</code>（由 python/build_site.py 自動轉成網頁，內容以原始檔為準）</p>
{body}
</main>

<footer class="site-footer">
  <div class="wrap"><p><a href="{root}docs/index.htm">文件總覽</a>｜<a href="{root}index.htm">回成果首頁</a>｜<a href="{root}docs/rubric.htm">評分項目對照表</a></p></div>
</footer>
</body>
</html>
"""


def render_page(title, body_html, out_site_path, source):
    depth = out_site_path.count("/")
    return PAGE_TEMPLATE.format(title=html.escape(title), root="../" * depth,
                                body=body_html, source=html.escape(source))


def first_heading(text, default):
    m = re.search(r"^#\s+(.+)$", text, flags=re.MULTILINE)
    return re.sub(r"[*`]", "", m.group(1)).strip() if m else default


def convert(text, src_repo_path, out_site_path, link_map, title=None, inserts=None):
    """一份 Markdown → 完整 .htm 文字。

    inserts：{代號: 已信任的 HTML}；Markdown 中單獨一行 [[insert:代號]] 會換成該 HTML
    （用來放本組自己畫的 SVG 流程圖；這段不經過過濾器，所以只放程式產生的固定內容）。
    """
    inserts = inserts or {}
    tokens = {}

    def keep(m):
        key = m.group(1)
        if key not in inserts:
            raise KeyError(f"{src_repo_path}：找不到插入內容 {key}")
        token = f"FPAINSERT{len(tokens)}TOKEN"
        tokens[token] = inserts[key]
        return token

    text = re.sub(r"^\[\[insert:([a-z0-9_]+)\]\]$", keep, text, flags=re.MULTILINE)
    body = sanitize(markdown_to_html(text),
                    lambda tag, attr, value: link_map.rewrite(src_repo_path, out_site_path, value))
    for token, fragment in tokens.items():
        body = body.replace(f"<p>{token}</p>", fragment).replace(token, fragment)
    return render_page(title or first_heading(text, src_repo_path), body, out_site_path, src_repo_path)
