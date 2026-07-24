import os
import glob

# 1. Update platform.css to make sidebar scrollable
css_path = 'd:/Zerokost/Biologics Discovery -v4/frontend/static/css/platform.css'
with open(css_path, 'r', encoding='utf-8') as f:
    css_content = f.read()

# Replace overflow: hidden with overflow-y: auto for the sidebar
css_content = css_content.replace('overflow: hidden !important;', 'overflow-y: auto !important; overflow-x: hidden !important;')

with open(css_path, 'w', encoding='utf-8') as f:
    f.write(css_content)
print(f"Updated {css_path}")

# 2. Remove User Guide from sidebar in all HTML templates
templates_dir = 'd:/Zerokost/Biologics Discovery -v4/frontend/templates'
files = glob.glob(os.path.join(templates_dir, '*.html'))

target_line = '<a href="user_guide.html" class="sidebar-item"><i class="fas fa-book-open"></i><span>User Guide</span></a>'
target_line2 = '<a href="user_guide.html" class="sidebar-item"><i class="fas fa-book-open"></i><span>User Guide</span></a>'

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    new_lines = []
    for line in lines:
        if 'user_guide.html' in line and 'sidebar-item' in line:
            continue  # Skip the line containing the user guide in the sidebar
        new_lines.append(line)
        
    with open(file, 'w', encoding='utf-8') as f:
        f.writelines(new_lines)
    print(f"Updated {os.path.basename(file)}")

print("Done updating sidebar.")
