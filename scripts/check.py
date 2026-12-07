"""Run the same offline verification suite locally and in GitHub Actions."""
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]

def main():
    node = shutil.which('node')
    if not node:
        raise SystemExit('Node.js 22+ is required for JavaScript checks.')
    commands = [[sys.executable, 'verify.py']]
    commands.extend([node, '--check', str(path.relative_to(ROOT))]
                    for path in sorted(ROOT.glob('*.js')))
    commands.append([node, '--test', *[str(p.relative_to(ROOT)) for p in sorted(ROOT.glob('*.test.mjs'))]])
    commands.extend([sys.executable, *args] for args in [
        ['build_dr4.py', '--check'], ['verify_dr4.py'],
        ['verify_systems.py'], ['build_catalog.py', '--check'],
    ])
    for command in commands:
        print('Running:', ' '.join(command), flush=True)
        subprocess.run(command, cwd=ROOT, check=True)
    print('All checks passed.')

if __name__ == '__main__':
    main()
