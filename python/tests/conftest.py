"""測試共用設定：repo 與 site/ 的路徑。"""
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
SITE_ROOT = REPO_ROOT / "site"
