"""Run with python3 -m unittest discover -s safari. No Xcode or network required."""
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import zipfile

import build_macos as mac


class MacBuildTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.archive = self.root / "sample.zip"
        self.output = self.root / "output"

    def test_xcode_16_fallback(self):
        with patch.object(mac.subprocess, "run") as run:
            run.side_effect = [mac.subprocess.CompletedProcess([], code) for code in (1, 0)]
            self.assertEqual(mac.packager(), "safari-web-extension-converter")

    def test_source_build_uses_scratch_directory(self):
        with patch.object(mac.subprocess, "run") as run:
            archive = mac.build_sources(self.root)
        version = json.loads((self.root / "package.json").read_text())["version"]
        self.assertEqual(archive, self.root / "dist" / f"pepperfilter-safari-{version}.zip")
        self.assertEqual(run.call_args_list[0].args[0][:3], ["npm", "ci", "--ignore-scripts"])
        for call in run.call_args_list:
            self.assertEqual(call.kwargs["cwd"], self.root)

    def test_rejects_mismatched_version_before_npm(self):
        project = self.root / "project"
        project.mkdir()
        with patch.object(mac.subprocess, "run") as run:
            mac.build_sources(project)
            run.reset_mock()
            (project / "package.json").write_text('{"version":"0.0.0"}')
            with patch.object(mac, "PROJECT", project), self.assertRaises(ValueError):
                mac.build_sources(self.root)
            run.assert_not_called()

    def test_rejects_other_browsers_and_nested_files(self):
        with patch.object(mac, "packager"), patch.object(mac.subprocess, "run") as run:
            for name in ("manifest.json", "sub/manifest.json"):
                with zipfile.ZipFile(self.archive, "w") as archive:
                    archive.writestr(name, '{"name":"pepperfilter","version":"2.1.9"}')
                with self.assertRaises(ValueError):
                    mac.build(self.archive, self.output)
            run.assert_not_called()

    def test_explicit_output_never_overwrites_or_runs_npm(self):
        self.output.mkdir()
        target = self.output / "PepperFilter-macOS-test-2.1.7.zip"
        target.write_bytes(b"previous")
        with patch.object(mac, "packager"), patch.object(mac.subprocess, "run") as run:
            with self.assertRaises(FileExistsError):
                mac.build(mac.PROJECT / "safari/pepperfilter-safari-2.1.7.zip", self.output)
            run.assert_not_called()
        self.assertEqual(target.read_bytes(), b"previous")
