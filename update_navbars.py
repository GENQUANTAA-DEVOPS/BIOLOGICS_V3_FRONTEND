import os
import glob
import re

template_dir = 'd:/Zerokost/Biologics Discovery -v4/frontend/templates'
files = glob.glob(os.path.join(template_dir, '*.html'))

token_html = '''
                <div style="display: flex; align-items: center; gap: 0.5rem; background: rgba(16, 185, 129, 0.1); padding: 0.4rem 1rem; border-radius: 8px; border: 1px solid rgba(16, 185, 129, 0.2); color: #10b981; font-weight: 700; margin-left: 1rem;">
                    <i class="fas fa-coins"></i> <span id="nav-tokens">Loading...</span> Tokens
                </div>'''

# Sidebar billing link
billing_html = '''
            <a href="billing.html" class="sidebar-item"><i class="fas fa-credit-card"></i><span>Billing & Tokens</span></a>'''

for file_path in files:
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    modified = False
    
    # 1. Inject tokens into header
    if 'id="nav-tokens"' not in content:
        pattern = r'(<div\s+style="[^"]*">\s*<i class="fas fa-user-circle")'
        if re.search(pattern, content):
            content = re.sub(pattern, token_html + '\\n                \\1', content)
            modified = True
            
    # 2. Inject Billing link into sidebar
    if 'href="billing.html"' not in content:
        sidebar_pattern = r'(<a href="settings\.html" class="sidebar-item">.*?</a\s*>)'
        if re.search(sidebar_pattern, content):
            content = re.sub(sidebar_pattern, billing_html + '\\n            \\1', content)
            modified = True
            
    if modified:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'Updated {os.path.basename(file_path)}')
