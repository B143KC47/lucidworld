# Contributing to LucidWorld

Thanks for your interest in improving **LucidWorld**!

## Development Setup

```bash
git clone https://github.com/B143KC47/lucidworld.git
cd lucidworld
pip install -e ".[dev]"
```

## Verification Before Opening a Pull Request

Every change should keep CPU verification fast, deterministic, and lint-clean:

```bash
ruff check src tests
pytest -q
lucidworld demo --output-dir /tmp/lucidworld_demo
```

## Design Invariants

1. **Fail-Closed Certification:** Never relax G-V-O-L thresholds (geometry margins, connected-component pixel size, dual-stage Layer O pixel diffs, or permissive license allowlists) without adding explicit regression tests proving zero silent label corruption.
2. **Zero Vendored Non-Permissive Assets:** Keep all 3D meshes, HDRIs, and real datasets fetched at runtime under verified permissive licenses (`CC0-1.0`, `CC-BY-4.0`, `MIT`, `Apache-2.0`) with pinned SHA-256 checksums.
3. **Zero Private Paths or Credentials:** Never hardcode personal Hugging Face repos, local user paths, or tokens in defaults or tests.
4. **Pure-CPU Testability:** All certifiers, split firewalls, bundle validators, and CPU proxy renderers must remain unit-testable without requiring a GPU or Blender installation.
