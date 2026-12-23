"""產生交件成果包：dist/G05/、dist/G05_manifest.csv、dist/115-1_StatSoft_G05_Final_v1.zip。

用法（在 repo 根目錄，先跑完 build_site.py 與 pytest）：
    .venv/Scripts/python.exe python/make_package.py                       # 開發版（可缺交件檔）
    .venv/Scripts/python.exe python/make_package.py --release --version final-v1.0 \
        --video-cloud-url https://drive.google.com/...                   # 交件版

會做的事：
1. 把 site/ 整個複製成 dist/G05/（含本機的 MP4；MP4 不進 git）。上傳課程伺服器的是 dist/G05/ 的內容。
2. 在 G05/repro/reproduce.htm 寫入版本標籤、commit SHA 與打包日期。
3. 產生 G05_manifest.csv（欄位依課程指引：檔名,用途,版本,公開或受限,相對路徑或穩定連結,SHA-256,備註）：
   G05/ 內每個檔案一列；受限項目（個人反思、試用者同意書）也列出，註明理由與存放位置。
4. 壓成 ZIP，根目錄是 G05/ 與 G05_manifest.csv；壓完重新解壓，逐一核對 SHA-256。
5. 把 ZIP 與 manifest 各複製一份到 dist/G05/，讓首頁與重現頁的下載連結有效。

交件版（--release）另外要求：所有交件檔都在、工作目錄沒有未 commit 的修改、有指定版本標籤。
本程式不連網、不上傳；上傳課程伺服器由本人執行。
"""
import argparse
import csv
import datetime
import hashlib
import html
import io
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parent
SITE_ROOT = REPO_ROOT / "site"
DIST = REPO_ROOT / "dist"
GROUP = "G05"
ZIP_NAME = f"115-1_StatSoft_{GROUP}_Final_v1.zip"
MANIFEST_NAME = f"{GROUP}_manifest.csv"
MANIFEST_COLUMNS = ["檔名", "用途", "版本", "公開或受限", "相對路徑或穩定連結", "SHA-256", "備註"]
DELIVERABLES = [
    "report/G05_Report.pdf", "report/G05_Report.docx",
    "slides/G05_Slides.pdf", "slides/G05_Slides.pptx",
    "media/G05_Video.mp4", "media/G05_Subtitles.srt", "media/G05_Transcript.pdf",
]
VIDEO = "media/G05_Video.mp4"
CLOUD_PREFIX = "https://drive.google.com/"
VERSION_MARK = '<p id="build-version" class="pending">'
RESTRICTED = [
    ("個人反思", "期末個人反思", "含個人評價，依課程指引第 13 章只交教師私密收件區，不放進 repo、網站或 AI 工具"),
    ("試用者同意書", "試用前的知情同意紀錄", "含試用者個資，只交教師私密收件區；網站與文件只放匿名彙整"),
]

# 用途：依路徑前綴判斷（由細到粗排列）
PURPOSES = [
    ("index.htm", "成果首頁"),
    ("game.htm", "遊戲關卡選單"),
    ("summary.htm", "直覺誤差總結頁"),
    ("about.htm", "方法與結果頁"),
    ("level1_monty.htm", "第 1 關網頁"),
    ("level2_birthday.htm", "第 2 關網頁"),
    ("level3_coupon.htm", "第 3 關網頁"),
    ("level4_bayes.htm", "第 4 關網頁"),
    ("report/", "書面報告"),
    ("slides/", "簡報"),
    ("media/G05_Video.mp4", "成果影片（本地 MP4，網頁直接播放）"),
    ("media/", "影片頁、字幕與文字稿"),
    ("docs/transcripts/", "AI 對話紀錄（去識別化）"),
    ("docs/", "專題文件（Markdown 轉網頁）"),
    ("repro/data/", "重現用資料（R 結果、交叉驗證）"),
    ("repro/code/", "重現用程式"),
    ("repro/", "重現說明"),
    ("assets/img/r_", "R 模擬圖表"),
    ("assets/img/", "角色與道具圖"),
    ("assets/js/results_data.js", "網站用 R 結果資料"),
    ("assets/js/", "網站程式"),
    ("assets/css/", "網站樣式"),
]


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def purpose_of(rel):
    for prefix, purpose in PURPOSES:   # PURPOSES 由細到粗排列，第一個符合的就是答案
        if rel.startswith(prefix):
            return purpose
    return "網站檔案"


def git(*args):
    try:
        return subprocess.run(["git", *args], cwd=REPO_ROOT, capture_output=True, text=True,
                              encoding="utf-8", check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return ""


def missing_deliverables(site_root=SITE_ROOT):
    return [f for f in DELIVERABLES if not (site_root / f).is_file()]


def write_version(package_root, version, commit, dirty, today):
    """把版本資訊寫進成果包裡的 reproduce.htm（只改 dist 內的複本，不改 site/）。"""
    page = package_root / "repro" / "reproduce.htm"
    text = page.read_text(encoding="utf-8")
    start = text.find(VERSION_MARK)
    if start < 0:
        raise ValueError("reproduce.htm 找不到版本欄位（請先執行 build_site.py）")
    end = text.index("</p>", start) + len("</p>")
    note = "（打包時有未 commit 的修改，僅供測試）" if dirty else ""
    info = (f'<p id="build-version"><strong>交件版本：</strong>{html.escape(version)}　'
            f"<strong>commit：</strong><code>{html.escape(commit or '不明')}</code>　"
            f"<strong>打包日期：</strong>{today}{note}<br>"
            f'<strong>下載：</strong><a href="../{ZIP_NAME}">成果包 ZIP（{ZIP_NAME}）</a>、'
            f'<a href="../{MANIFEST_NAME}">{MANIFEST_NAME}</a>（線上版提供；ZIP 解壓後的副本不含 ZIP 本身）</p>')
    page.write_text(text[:start] + info + text[end:], encoding="utf-8", newline="\n")


def build_manifest(package_root, version, cloud_url=None):
    """回傳 manifest 的列（list of dict）。"""
    rows = []
    for path in sorted(p for p in package_root.rglob("*") if p.is_file()):
        rel = path.relative_to(package_root).as_posix()
        note = ""
        if rel == VIDEO:
            note = "MP4 不進 git，SHA-256 由本機檔案計算"
            note += f"；雲端連結（補充）：{cloud_url}" if cloud_url else "；不放雲端，影片放在課程伺服器"
        rows.append({"檔名": path.name, "用途": purpose_of(rel), "版本": version, "公開或受限": "公開",
                     "相對路徑或穩定連結": f"{GROUP}/{rel}", "SHA-256": sha256(path), "備註": note})
    for name, purpose, reason in RESTRICTED:
        rows.append({"檔名": name, "用途": purpose, "版本": version, "公開或受限": "受限",
                     "相對路徑或穩定連結": "教師私密收件區（不在成果包內）", "SHA-256": "",
                     "備註": reason})
    return rows


def manifest_bytes(rows):
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=MANIFEST_COLUMNS, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return ("\ufeff" + buf.getvalue()).encode("utf-8")   # 加 BOM：Excel 開啟中文不亂碼


def make_zip(dist, package_root, manifest_path):
    zip_path = dist / ZIP_NAME
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for path in sorted(p for p in package_root.rglob("*") if p.is_file()):
            zf.write(path, f"{GROUP}/" + path.relative_to(package_root).as_posix())
        zf.write(manifest_path, MANIFEST_NAME)
    return zip_path


def verify_zip(zip_path):
    """重新解壓 ZIP，逐一核對 manifest 的 SHA-256。回傳問題清單。"""
    problems = []
    with tempfile.TemporaryDirectory() as tmp:
        with zipfile.ZipFile(zip_path) as zf:
            names = zf.namelist()
            bad_root = [n for n in names if not (n.startswith(f"{GROUP}/") or n == MANIFEST_NAME)]
            if bad_root:
                problems.append(f"ZIP 根目錄只能有 {GROUP}/ 與 {MANIFEST_NAME}：{bad_root[:5]}")
            zf.extractall(tmp)
        root = Path(tmp)
        with (root / MANIFEST_NAME).open(encoding="utf-8-sig", newline="") as f:
            rows = list(csv.DictReader(f))
        listed = set()
        for row in rows:
            if row["公開或受限"] != "公開":
                continue
            rel = row["相對路徑或穩定連結"]
            listed.add(rel)
            target = root / rel
            if not target.is_file():
                problems.append(f"manifest 列出但 ZIP 裡沒有：{rel}")
            elif sha256(target) != row["SHA-256"]:
                problems.append(f"SHA-256 不符：{rel}")
        actual = {p.relative_to(root).as_posix() for p in (root / GROUP).rglob("*") if p.is_file()}
        for rel in sorted(actual - listed):
            problems.append(f"ZIP 裡有但 manifest 沒列：{rel}")
    return problems


def package(version="開發版", release=False, cloud_url=None, dist=DIST, site_root=SITE_ROOT):
    """主流程；回傳 (zip 路徑, manifest 列)。有問題時丟出 SystemExit。"""
    if cloud_url and not cloud_url.startswith(CLOUD_PREFIX):
        raise SystemExit(f"雲端連結必須是 {CLOUD_PREFIX} 開頭")
    if not (site_root / "repro" / "reproduce.htm").exists():
        raise SystemExit("找不到 site/repro/reproduce.htm，請先執行 python/build_site.py")
    commit = git("rev-parse", "HEAD")
    dirty = bool(git("status", "--porcelain"))
    if release:
        problems = []
        missing = missing_deliverables(site_root)
        if missing:
            problems.append(f"缺少交件檔：{missing}")
        if dirty:
            problems.append("工作目錄有未 commit 的修改")
        if version == "開發版":
            problems.append("交件版要指定 --version（例如 final-v1.0）")
        if not commit:
            problems.append("讀不到 commit SHA")
        if problems:
            raise SystemExit("交件版檢查沒有通過：\n- " + "\n- ".join(problems))
    dist.mkdir(parents=True, exist_ok=True)
    package_root = dist / GROUP
    if package_root.exists():
        shutil.rmtree(package_root)
    shutil.copytree(site_root, package_root)
    # 空資料夾（例如 12/17 留下的 site/game/）不會進 manifest，也不帶進上傳資料夾
    for d in sorted(package_root.rglob("*"), key=lambda x: len(x.parts), reverse=True):
        if d.is_dir() and not any(d.iterdir()):
            d.rmdir()
    write_version(package_root, version, commit, dirty, datetime.date.today().isoformat())
    rows = build_manifest(package_root, version, cloud_url)
    manifest_path = dist / MANIFEST_NAME
    manifest_path.write_bytes(manifest_bytes(rows))
    zip_path = make_zip(dist, package_root, manifest_path)
    problems = verify_zip(zip_path)
    if problems:
        raise SystemExit("ZIP 核對失敗：\n- " + "\n- ".join(problems))
    # 上傳課程伺服器的是 dist/G05/ 的內容：ZIP 與 manifest 也放一份進去，網頁才能提供下載
    # （在 ZIP 做好、核對完之後才複製，所以 ZIP 不會包含自己，manifest 也不列這兩個檔）
    shutil.copyfile(zip_path, package_root / ZIP_NAME)
    shutil.copyfile(manifest_path, package_root / MANIFEST_NAME)
    return zip_path, rows


def main(argv=None):
    ap = argparse.ArgumentParser(description="產生交件成果包、manifest 與 ZIP")
    ap.add_argument("--version", default="開發版", help="版本標籤，例如 final-v1.0")
    ap.add_argument("--release", action="store_true", help="交件版：缺檔或有未 commit 修改就停止")
    ap.add_argument("--video-cloud-url", default=None, help="影片雲端連結（補充，寫在 manifest 備註）")
    args = ap.parse_args(argv)
    zip_path, rows = package(args.version, args.release, args.video_cloud_url)
    public = [r for r in rows if r["公開或受限"] == "公開"]
    size = zip_path.stat().st_size
    print(f"成果包：dist/{GROUP}/（{len(public)} 個檔案）")
    print(f"manifest：dist/{MANIFEST_NAME}（公開 {len(public)} 列、受限 {len(rows) - len(public)} 列）")
    print(f"ZIP：dist/{ZIP_NAME}（{size / 1024 / 1024:.2f} MB），解壓核對 SHA-256 全部相符")
    missing = missing_deliverables()
    if missing:
        print(f"注意：開發版，尚缺交件檔 {missing}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
