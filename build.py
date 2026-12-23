from pathlib import Path
import json, zipfile, shutil, subprocess, sys
international = "--international" in sys.argv
root = Path(__file__).resolve().parent
from datetime import datetime, timezone
dist = root/'dist'
backup = dist/'archiwum'/datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S.%fZ')

def archive(path):
    if path.exists() or path.is_symlink():
        backup.mkdir(parents=True, exist_ok=True)
        old = backup/path.name
        if old.exists() or old.is_symlink():
            raise FileExistsError(old)
        path.rename(old)
        print(f'{path} -> {old}')

archive(dist/'engine.js')
archive(dist/'re2.js')
subprocess.run(['node','bundle.cjs'],cwd=root,check=True)
common = (root/'src/common.js').read_bytes()
for target in ('firefox', 'chromium', 'safari'):
    dest = root/'dist'/(target + ('-intl' if international else ''))
    archive(dest)
    shutil.copytree(root/'src',dest,ignore=shutil.ignore_patterns('common.js', 'safari-settings.js', 'safari-settings.css'))
    if target == 'safari':
        # Safari can inject the same scripts twice into one document. Keep
        # common.js bindings inside a block and install listeners only once.
        shutil.copyfile(dist/'re2.js', dest/'engine.js')
        # Keep the Safari settings UI out of the other browser packages.
        for ext in ('js', 'css'):
            panel = dest / f'panel.{ext}'
            settings = root / 'src' / f'safari-settings.{ext}'
            panel.write_bytes(panel.read_bytes() + b'\n' + settings.read_bytes())
        for name in ('panel', 'filter'):
            entry = dest/f'{name}.js'
            guard = f'globalThis.__pepperfilter_{name}'
            start = f'"use strict";\nif ({guard} !== document) {{\n{guard} = document;\n'
            entry.write_bytes(start.encode() + common + b'\n' + entry.read_bytes() + b'\n}\n')
    else:
        shutil.copyfile(dist/'engine.js', dest/'engine.js')
    shutil.copyfile(root/'node_modules/re2js/LICENSE',dest/'RE2JS-LICENSE.txt')
    shutil.copyfile(dest/'panel.html',dest/'options.html')
    manifest=dest/'manifest.json'
    data=json.loads(manifest.read_text(encoding='utf8'))
    if international:
        data['name']='pepperfilter · international beta'
        data['content_scripts'][0]['matches'] += ['https://www.'+name+'/*' for name in ['mydealz.de','dealabs.com','hotukdeals.com']]
        data['browser_specific_settings']['gecko']['id']='{f794b81e-7de7-45db-a077-e47c3f72e21c}'
        for file in ['panel.html','options.html']:
            f=dest/file
            f.write_text(f.read_text(encoding='utf8').replace('PEPPER.PL','INTERNATIONAL'),encoding='utf8')
    if target in ('chromium', 'safari'):
        data['background'] = {'service_worker': 'background.js'}
        del data['browser_specific_settings']
    if target=='safari':
        data['options_ui'].pop('open_in_tab', None)
        data['host_permissions'] = data['content_scripts'][0]['matches']
        shutil.copyfile(root/'LICENSE',dest/'PepperFilter-LICENSE.txt')
    manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    output = dest.parent/f"pepperfilter-{dest.name}-{data['version']}.zip"
    archive(output)
    with zipfile.ZipFile(output,'x') as z:
        for p in sorted(dest.iterdir()):
            z.writestr(zipfile.ZipInfo(p.name),p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
