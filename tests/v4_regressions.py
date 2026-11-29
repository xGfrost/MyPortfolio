"""Reuse prior assertions unchanged, storing this run separately from V2/V3 evidence."""
import json,sys
from pathlib import Path

names=sys.argv[1:] or ['portfolio_v3_check.py','v3_focus_check.py','v3_interaction_check.py','cross_browser_check.py','lifecycle_check.py','portfolio_check.py']
out=Path('docs/screenshots/v4/regressions');out.mkdir(parents=True,exist_ok=True)
# portfolio_v3_check protects exactly the V2/V3 renderer/data/photograph hashes.
v3=out/'v3';v3.mkdir(exist_ok=True)
(v3/'protected-baseline.json').write_text(Path('docs/screenshots/v3/protected-baseline.json').read_text())
summary=[]
for name in names:
    script=Path('tests')/name
    source=script.read_text(encoding='utf-8').replace('docs/screenshots/v2','docs/screenshots/v4/regressions/v2').replace('docs/screenshots/v3','docs/screenshots/v4/regressions/v3')
    print('RUN EXISTING:',name,flush=True)
    old_argv=sys.argv
    try:
        sys.argv=[str(script)]
        exec(compile(source,str(script),'exec'),{'__name__':'__main__','__file__':str(script)})
        summary.append({'script':name,'status':'passed'})
    finally:sys.argv=old_argv
(out/'executed.json').write_text(json.dumps(summary,indent=2))
