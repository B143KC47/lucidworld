"""End-to-end CPU tests for the `lucidworld` CLI (`info`, `demo`, `validate-bundles`)."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from lucidworld import __version__, cli


def test_cli_info_prints_valid_json(capsys: pytest.CaptureFixture[str]) -> None:
    rc = cli.main(["info"])
    assert rc == 0
    payload = json.loads(capsys.readouterr().out)
    assert payload["package"] == "lucidworld"
    assert payload["version"] == __version__
    assert payload["dependencies"]["numpy"] is True
    assert payload["dependencies"]["PIL"] is True


def test_cli_demo_certifies_and_validates_all_four_bundles(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    out_dir = tmp_path / "demo_run"
    rc = cli.main(["demo", "--output-dir", str(out_dir), "--seed", "42", "--bundles", "A,B,C,D"])
    assert rc == 0
    summary = json.loads(capsys.readouterr().out)
    assert summary["validated_bundles"] == 4
    assert summary["total_certified_cells"] >= 12
    assert set(summary["bundles"].keys()) == {
        "bundle_A_occ",
        "bundle_B_frame",
        "bundle_C_sliver",
        "bundle_D_twoview",
    }

    records_path = out_dir / "records.jsonl"
    assert records_path.is_file()
    assert (out_dir / "summary.json").is_file()

    # Re-validate exported JSONL through the standalone CLI validator
    rc_val = cli.main(["validate-bundles", str(records_path)])
    assert rc_val == 0
    val_out = json.loads(capsys.readouterr().out)
    assert val_out["passed"] is True
    assert val_out["validated_bundles"] == 4
