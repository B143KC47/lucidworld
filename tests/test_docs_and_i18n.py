"""Verification tests for internationalized READMEs and GitHub Pages site assets."""

from __future__ import annotations

import re
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]


def _extract_relative_paths(markdown_text: str) -> list[str]:
    found: list[str] = []
    # Markdown links/images: [text](path) or ![alt](path)
    for m in re.finditer(r"\]\(([^)#\s]+)\)", markdown_text):
        target = m.group(1).strip()
        if not target.startswith(("http://", "https://", "mailto:", "#")):
            found.append(target)
    # HTML img/a/source attributes: src="...", srcset="...", or href="..."
    for m in re.finditer(r'(?:srcset|src|href)="([^"#\s]+)"', markdown_text):
        target = m.group(1).strip()
        if not target.startswith(("http://", "https://", "mailto:", "#")):
            found.append(target)
    return found


def test_internationalized_readmes_exist_and_resolve_all_relative_links() -> None:
    readme_files = [
        REPO_ROOT / "README.md",
        REPO_ROOT / "docs" / "i18n" / "README.zh-CN.md",
        REPO_ROOT / "docs" / "i18n" / "README.ja.md",
    ]
    for md_path in readme_files:
        assert md_path.is_file(), f"Missing README: {md_path}"
        text = md_path.read_text(encoding="utf-8")
        rels = _extract_relative_paths(text)
        assert rels, f"Expected relative asset/i18n links in {md_path}"
        for rel in rels:
            resolved = (md_path.parent / rel).resolve()
            assert resolved.exists(), f"Broken relative link {rel!r} in {md_path} -> {resolved}"


def test_github_pages_site_files_and_referenced_assets_exist() -> None:
    docs_dir = REPO_ROOT / "docs"
    for name in (".nojekyll", "index.html", "styles.css", "app.js"):
        assert (docs_dir / name).is_file(), f"Missing GitHub Pages file: docs/{name}"

    html = (docs_dir / "index.html").read_text(encoding="utf-8")
    assert 'href="styles.css"' in html
    assert 'src="app.js"' in html
    assert 'data-lang="en"' in html and 'data-lang="zh"' in html and 'data-lang="ja"' in html

    js = (docs_dir / "app.js").read_text(encoding="utf-8")
    asset_refs = sorted(set(re.findall(r"assets/[A-Za-z0-9_.-]+\.(?:webp|png|svg)", js)))
    assert len(asset_refs) == 7, f"Expected 7 Blender Cycles gallery assets, found {asset_refs}"
    for rel in asset_refs:
        assert (docs_dir / rel).is_file(), f"Missing GitHub Pages asset docs/{rel}"
