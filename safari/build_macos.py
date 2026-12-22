"""Build a test macOS app from source or a verified PepperFilter Safari ZIP."""

import argparse
import json
from pathlib import Path
import plistlib
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile


PROJECT = Path(__file__).resolve().parents[1]


def packager():
    for name in ("safari-web-extension-packager", "safari-web-extension-converter"):
        probe = subprocess.run(["xcrun", "--find", name], capture_output=True, text=True)
        if probe.returncode == 0:
            print(f"Using {name}", flush=True)
            return name
    raise RuntimeError("W wybranym Xcode brakuje narzędzia do pakowania rozszerzeń Safari. Sprawdź xcode-select -p.")


def build_sources(work):
    # npm ci replaces node_modules. Keep both dependencies and dist in a scratch copy.
    for name in ("package.json", "package-lock.json", "bundle.cjs", "build.py", "LICENSE"):
        shutil.copyfile(PROJECT / name, work / name)
    shutil.copytree(PROJECT / "src", work / "src")
    version = json.loads((work / "package.json").read_text(encoding="utf-8"))["version"]
    if version != json.loads((work / "src/manifest.json").read_text(encoding="utf-8"))["version"]:
        raise ValueError("Różne wersje w package.json i src/manifest.json")
    print(f"Buduję rozszerzenie {version} ze źródeł…", flush=True)
    subprocess.run(["npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund"], cwd=work, check=True)
    subprocess.run([sys.executable, "build.py"], cwd=work, check=True)
    return work / "dist" / f"pepperfilter-safari-{version}.zip"


def build(archive=None, output=None):
    with tempfile.TemporaryDirectory() as work:
        root = Path(work).resolve()
        tool = packager()
        if archive is None:
            if not all(shutil.which(name) for name in ("node", "npm")):
                raise RuntimeError("Potrzebujesz Node.js i npm. Jeśli używasz nvm, uruchom npm run build:macos w Terminalu.")
            archive = build_sources(root)
        source = root / "extension"
        with zipfile.ZipFile(archive) as package:
            # Release ZIPs contain one flat directory of extension resources.
            names = package.namelist()
            for name in names:
                if Path(name).name != name or name.startswith("."):
                    raise ValueError(f"Unexpected resource path: {name}")
            if len(names) != len(set(names)) or "manifest.json" not in names:
                raise ValueError("Oczekiwano ZIP-a Safari z jednym manifestem")
            manifest = json.loads(package.read("manifest.json"))
            if not isinstance(manifest, dict) or manifest.get("name") != "pepperfilter":
                raise ValueError("To nie jest paczka pepperfilter")
            version = manifest.get("version")
            if not isinstance(version, str) or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version):
                raise ValueError("Niepoprawna wersja w manifeście")
            if not manifest.get("host_permissions") or manifest.get("options_ui") != {"page": "options.html"}:
                raise ValueError("Wybierz ZIP pepperfilter dla Safari")
            package.extractall(source)

        if output is None:
            output = PROJECT / "dist" / "macos"
            output.mkdir(parents=True, exist_ok=True)
            output = Path(tempfile.mkdtemp(prefix=f"{version}-", dir=output))
        else:
            output.mkdir(parents=True, exist_ok=True)
        target = output / f"PepperFilter-macOS-test-{version}.zip"
        if target.exists():
            raise FileExistsError(target)

        subprocess.run([
            "xcrun", tool, str(source),
            "--project-location", str(root), "--app-name", "PepperFilter",
            "--bundle-identifier", "local.testing.PepperFilter",
            "--macos-only", "--swift", "--copy-resources", "--no-open", "--no-prompt",
        ], check=True)
        derived = root / "build"
        subprocess.run([
            "xcodebuild", "-quiet", "-project", str(root / "PepperFilter/PepperFilter.xcodeproj"),
            "-scheme", "PepperFilter", "-configuration", "Release",
            "-destination", "generic/platform=macOS", "-derivedDataPath", str(derived),
            "MACOSX_DEPLOYMENT_TARGET=15.4", f"MARKETING_VERSION={version}",
            "CODE_SIGN_STYLE=Manual", "CODE_SIGN_IDENTITY=-", "DEVELOPMENT_TEAM=",
            "PROVISIONING_PROFILE_SPECIFIER=", "build",
        ], check=True)

        app = derived / "Build/Products/Release/PepperFilter.app"
        extension, = (app / "Contents/PlugIns").glob("*.appex")
        for bundle in (app, extension):
            info = plistlib.loads((bundle / "Contents/Info.plist").read_bytes())
            if info["CFBundleShortVersionString"] != version:
                raise ValueError(f"Wrong version in {bundle.name}")
            signature = subprocess.check_output(
                ["codesign", "-dv", str(bundle)], stderr=subprocess.STDOUT, text=True)
            if "Signature=adhoc" not in signature.splitlines():
                raise ValueError(f"Expected ad hoc signing for {bundle.name}")
        subprocess.run(["codesign", "--verify", "--deep", "--strict", str(app)], check=True)
        resources = extension / "Contents/Resources"
        for item in source.iterdir():
            if item.read_bytes() != (resources / item.name).read_bytes():
                raise ValueError(f"Modified extension resource: {item.name}")

        result = root / target.name
        subprocess.run(["ditto", "-c", "-k", "--keepParent", str(app), str(result)], check=True)
        with result.open("rb") as src, target.open("xb") as dest:
            dest.write(src.read())
        return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", nargs="?", type=Path, help="Verified Safari ZIP (default: build from source)")
    parser.add_argument("output", nargs="?", type=Path, help="Destination directory (default: new folder in dist/macos)")
    parser.add_argument("--reveal", action="store_true", help="Reveal the result in Finder")
    args = parser.parse_args()
    try:
        if sys.platform != "darwin" or not shutil.which("xcrun") or not shutil.which("xcodebuild"):
            raise RuntimeError("Potrzebujesz macOS i pełnego Xcode.")
        target = build(args.archive, args.output)
    except (OSError, RuntimeError, ValueError, KeyError,
            zipfile.BadZipFile, subprocess.CalledProcessError) as error:
        parser.exit(1, f"Nie udało się zbudować aplikacji. {error}\n")
    print(f"Gotowa paczka testowa (podpis ad hoc): {target}")
    if args.reveal:
        subprocess.run(["open", "-R", str(target)], check=False)
