import os
import glob

templates_dir = 'd:/Zerokost/Biologics Discovery -v4/frontend/templates'
files = glob.glob(os.path.join(templates_dir, '*.html'))

search_text = "GenQuantis Discovery"
replace_text = "GenesysQuantis Discovery"

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if search_text in content:
        new_content = content.replace(search_text, replace_text)
        with open(file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated {os.path.basename(file)}")

print("Done updating navbar branding.")
