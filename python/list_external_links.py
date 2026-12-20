"""列出網站裡所有外部連結，讓本人交件前逐一點開確認（教師 2026-12-19 公告：繳交前確認所有連結可開啟）。

本程式**不連網**，只讀 site/ 的 .htm 檔；本地連結已由 pytest 自動檢查，外部連結要人工確認。
用法（在 repo 根目錄）：
    .venv/Scripts/python.exe python/list_external_links.py
輸出 Markdown 勾選清單，可以貼進 docs/final_check.md。
"""
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

SITE_ROOT = Path(__file__).resolve().parent.parent / "site"


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in ("href", "src") and value and urlparse(value).scheme in ("http", "https"):
                self.links.append(value.strip())


def external_links(site_root=SITE_ROOT):
    """回傳 {網址: [出現的頁面, ...]}，依網址排序。"""
    found = {}
    for page in sorted(site_root.rglob("*.htm")):
        parser = LinkParser()
        parser.feed(page.read_text(encoding="utf-8"))
        for url in parser.links:
            found.setdefault(url, []).append(page.relative_to(site_root).as_posix())
    return dict(sorted(found.items()))


def main():
    links = external_links()
    print(f"## 外部連結人工檢查（共 {len(links)} 個；請用無痕視窗逐一點開）\n")
    for url, pages in links.items():
        print(f"- [ ] {url}（出現在：{'、'.join(sorted(set(pages)))}）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
