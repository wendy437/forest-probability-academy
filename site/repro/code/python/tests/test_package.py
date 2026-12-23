"""make_package.py：成果包、manifest、ZIP 的測試（全部在暫存資料夾進行，不動 dist/）。"""
import csv
import shutil
import zipfile

import pytest

import make_package as mp
from conftest import SITE_ROOT


def read_manifest(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        return reader.fieldnames, list(reader)


@pytest.fixture(scope="module")
def dev_package(tmp_path_factory):
    dist = tmp_path_factory.mktemp("dist")
    zip_path, rows = mp.package(dist=dist)
    return dist, zip_path, rows


def test_zip_name_and_root(dev_package):
    dist, zip_path, _ = dev_package
    assert zip_path.name == "115-1_StatSoft_G05_Final_v1.zip"
    with zipfile.ZipFile(zip_path) as zf:
        roots = {n.split("/")[0] for n in zf.namelist()}
    assert roots == {"G05", "G05_manifest.csv"}


def test_manifest_columns_follow_guideline(dev_package):
    dist, _, _ = dev_package
    header, rows = read_manifest(dist / "G05_manifest.csv")
    assert header == ["檔名", "用途", "版本", "公開或受限", "相對路徑或穩定連結", "SHA-256", "備註"]
    assert all(r["用途"] and r["版本"] for r in rows)


def test_every_site_file_is_listed_with_hash(dev_package):
    dist, _, rows = dev_package
    listed = {r["相對路徑或穩定連結"] for r in rows if r["公開或受限"] == "公開"}
    expected = {"G05/" + p.relative_to(SITE_ROOT).as_posix() for p in SITE_ROOT.rglob("*") if p.is_file()}
    assert listed == expected
    assert all(len(r["SHA-256"]) == 64 for r in rows if r["公開或受限"] == "公開")


def test_restricted_items_listed_with_reason(dev_package):
    _, _, rows = dev_package
    restricted = [r for r in rows if r["公開或受限"] == "受限"]
    assert {r["檔名"] for r in restricted} == {"個人反思", "試用者同意書"}
    for r in restricted:
        assert "教師私密收件區" in r["相對路徑或穩定連結"] and r["備註"] and not r["SHA-256"]


def test_version_written_only_into_package(dev_package):
    """版本只寫進 dist/G05/；上傳的 dist/G05/ 也要有 ZIP 與 manifest，下載連結有效，ZIP 不包含自己。"""
    dist, zip_path, rows = dev_package
    packed = (dist / "G05" / "repro" / "reproduce.htm").read_text(encoding="utf-8")
    original = (SITE_ROOT / "repro" / "reproduce.htm").read_text(encoding="utf-8")
    assert "交件版本：</strong>開發版" in packed and "commit：" in packed
    assert mp.VERSION_MARK in original, "site/ 裡的原檔不可被改動"

    root = dist / "G05"
    assert (root / mp.ZIP_NAME).read_bytes() == zip_path.read_bytes()
    assert (root / mp.MANIFEST_NAME).read_bytes() == (dist / mp.MANIFEST_NAME).read_bytes()
    index = (root / "index.htm").read_text(encoding="utf-8")
    repro = (root / "repro" / "reproduce.htm").read_text(encoding="utf-8")
    assert f'href="{mp.ZIP_NAME}"' in index and f'href="{mp.MANIFEST_NAME}"' in index
    assert f'href="../{mp.ZIP_NAME}"' in repro and f'href="../{mp.MANIFEST_NAME}"' in repro
    with zipfile.ZipFile(zip_path) as zf:
        assert f"G05/{mp.ZIP_NAME}" not in zf.namelist()
    assert f"G05/{mp.ZIP_NAME}" not in {r["相對路徑或穩定連結"] for r in rows}
    # dist/G05/ 只能有 manifest 列出的公開檔，加上 ZIP 與 manifest；不可有空資料夾
    listed = {r["相對路徑或穩定連結"] for r in rows if r["公開或受限"] == "公開"}
    actual = {"G05/" + p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
    assert actual == listed | {f"G05/{mp.ZIP_NAME}", f"G05/{mp.MANIFEST_NAME}"}
    assert not [d for d in root.rglob("*") if d.is_dir() and not any(d.iterdir())]


def test_purposes():
    assert mp.purpose_of("media/G05_Video.mp4").startswith("成果影片")
    assert mp.purpose_of("media/G05_Subtitles.srt") == "影片頁、字幕與文字稿"
    assert mp.purpose_of("assets/img/r_level1_coverage.png") == "R 模擬圖表"
    assert mp.purpose_of("assets/img/owl_teacher.png") == "角色與道具圖"
    assert mp.purpose_of("docs/transcripts/stage0_planning.htm").startswith("AI 對話紀錄")
    assert mp.purpose_of("repro/data/level1_monty.csv").startswith("重現用資料")
    assert mp.purpose_of("index.htm") == "成果首頁"


def test_tampered_zip_is_detected(dev_package, tmp_path):
    _, zip_path, _ = dev_package
    bad = tmp_path / zip_path.name
    with zipfile.ZipFile(zip_path) as src, zipfile.ZipFile(bad, "w") as dst:
        for item in src.infolist():
            data = src.read(item)
            if item.filename == "G05/index.htm":
                data += b"<!-- changed -->"
            dst.writestr(item, data)
        dst.writestr("G05/extra.txt", "沒列在 manifest")
    problems = mp.verify_zip(bad)
    assert any("SHA-256 不符：G05/index.htm" in p for p in problems)
    assert any("manifest 沒列：G05/extra.txt" in p for p in problems)


def test_release_requires_deliverables(tmp_path):
    missing = mp.missing_deliverables()
    if not missing:
        pytest.skip("交件檔都已放入")
    with pytest.raises(SystemExit, match="缺少交件檔"):
        mp.package(version="final-v1.0", release=True, dist=tmp_path)


def test_release_requires_version_and_clean_tree(tmp_path, monkeypatch):
    site = tmp_path / "site"
    shutil.copytree(SITE_ROOT, site)
    for rel in mp.DELIVERABLES:
        (site / rel).parent.mkdir(parents=True, exist_ok=True)
        (site / rel).write_bytes(b"placeholder")
    monkeypatch.setattr(mp, "git", lambda *a: " M file" if a[0] == "status" else "abc123")
    with pytest.raises(SystemExit) as err:
        mp.package(release=True, dist=tmp_path / "dist", site_root=site)
    assert "未 commit" in str(err.value) and "--version" in str(err.value)


def test_release_with_video_and_cloud_link(tmp_path, monkeypatch):
    site = tmp_path / "site"
    shutil.copytree(SITE_ROOT, site)
    for rel in mp.DELIVERABLES:
        (site / rel).parent.mkdir(parents=True, exist_ok=True)
        (site / rel).write_bytes(b"placeholder " + rel.encode())
    monkeypatch.setattr(mp, "git", lambda *a: "" if a[0] == "status" else "abc123")
    url = "https://drive.google.com/file/d/example/view"
    zip_path, rows = mp.package(version="final-v1.0", release=True, cloud_url=url,
                                dist=tmp_path / "dist", site_root=site)
    video = [r for r in rows if r["相對路徑或穩定連結"] == "G05/media/G05_Video.mp4"]
    assert len(video) == 1 and url in video[0]["備註"] and video[0]["版本"] == "final-v1.0"
    packed = (tmp_path / "dist" / "G05" / "repro" / "reproduce.htm").read_text(encoding="utf-8")
    assert "final-v1.0" in packed and "abc123" in packed and "未 commit" not in packed


def test_cloud_link_must_be_drive():
    with pytest.raises(SystemExit, match="drive.google.com"):
        mp.package(cloud_url="https://example.com/video")
