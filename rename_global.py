import os
import glob
import re

templates_dir = 'd:/Zerokost/Biologics Discovery -v4/frontend/templates'
files = glob.glob(os.path.join(templates_dir, '*.html'))

search_pattern = re.compile(r'\bGenQuantis\b')
replace_text = "GenesysQuantis"

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if search_pattern.search(content):
        new_content = search_pattern.sub(replace_text, content)
        with open(file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated {os.path.basename(file)}")

print("Done globally replacing GenQuantis with GenesysQuantis.")
