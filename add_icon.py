import os
import glob
import re

templates_dir = 'd:/Zerokost/Biologics Discovery -v4/frontend/templates'
files = glob.glob(os.path.join(templates_dir, '*.html'))

search_pattern = re.compile(r'<span id="nav-tokens">.*?</span>')
replacement_str = '<span id="nav-tokens">Loading...</span> <a href="billing.html" style="color: inherit; text-decoration: none; display: flex; align-items: center;"><i class="fas fa-plus-circle" style="color: #10b981; margin-left: 0.3rem; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform=\'scale(1.1)\'" onmouseout="this.style.transform=\'scale(1)\'" title="Buy Tokens"></i></a>'

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if search_pattern.search(content) and 'fa-plus-circle' not in content:
        new_content = search_pattern.sub(replacement_str, content)
        with open(file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated UI in {os.path.basename(file)}")

print("Done injecting + icon.")
