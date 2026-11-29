"""Compare V2's protected content with this checkout's original Git revision."""
import re, subprocess
from pathlib import Path

def original(path):
    return subprocess.check_output(["git","show","HEAD:"+path]).decode("utf-8")

path="src/lib/project-data.ts"
assert Path(path).read_text(encoding="utf-8")==original(path), "Project data changed"
old=original("src/components/portfolio/portfolio-sections.tsx")
new=Path("src/components/portfolio/portfolio-sections.tsx").read_text(encoding="utf-8")
old_bio=re.search(r"const biography = \[(.*?)\];",old,re.S)[1]
new_bio=re.search(r"const biography = \[(.*?)\];",new,re.S)[1]
assert old_bio==new_bio,"Biography paragraphs changed"
for href in re.findall(r'href: "([^"]+)"',old):
    approved = href.replace('linkedin.com/in/muhfadelakbar','linkedin.com/in/muh-fadel-akbar')
    assert approved in new,approved
assert "Technologies listed in the original portfolio." not in new
print("PASS: project data identical; both biography paragraphs verbatim; social destinations preserved with approved LinkedIn update")
