import os
import glob
import re

templates_dir = 'd:/Zerokost/Biologics Discovery -v4/frontend/templates'
files = glob.glob(os.path.join(templates_dir, '*.html'))

# Regex to find the div containing nav-tokens
token_div_pattern = re.compile(
    r'<div[^>]*?>\s*<i class="fas fa-coins"></i>\s*<span id="nav-tokens">.*?</span>.*?Tokens\s*</div>',
    re.DOTALL
)

replacement_div = '''<div style="display: flex; align-items: center; gap: 0.5rem; background: #ffffff; padding: 0.4rem 1rem; border-radius: 8px; border: 1px solid rgba(17, 94, 89, 0.2); color: #115e59; font-weight: 800; margin-left: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <i class="fas fa-coins" style="color: #10b981;"></i> <span id="nav-tokens">Loading...</span>
                </div>'''

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if token_div_pattern.search(content):
        new_content = token_div_pattern.sub(replacement_div, content)
        with open(file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated token UI in: {os.path.basename(file)}")

# Now let's inject the token pricing table into billing.html
billing_file = os.path.join(templates_dir, 'billing.html')
if os.path.exists(billing_file):
    with open(billing_file, 'r', encoding='utf-8') as f:
        billing_content = f.read()
    
    if 'Token Usage Guide' not in billing_content:
        # Find the end of the pricing grid
        target_str = '<!-- Pro Tier -->'
        
        # we will just append it before the </main> tag
        closing_main_pattern = re.compile(r'</main>')
        
        pricing_guide = '''
            <div style="max-width: 900px; margin: 4rem auto 2rem auto; background: white; border-radius: 16px; padding: 2.5rem; box-shadow: 0 4px 6px rgba(0,0,0,0.02); border: 1px solid rgba(16,185,129,0.15);">
                <h3 style="color: #115e59; font-size: 1.5rem; margin-bottom: 1rem;"><i class="fas fa-calculator" style="color: #10b981; margin-right: 0.5rem;"></i> Token Usage Guide</h3>
                <p style="color: #64748b; font-size: 1rem; margin-bottom: 2rem;">Tokens are deducted automatically whenever you run a computational module on the platform. Below is the cost breakdown per module execution:</p>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                    <div style="display: flex; justify-content: space-between; padding: 1rem; background: #f8fafc; border-radius: 8px; border-left: 4px solid #3b82f6;">
                        <span style="font-weight: 600; color: #334155;">Target Explorer</span>
                        <span style="color: #10b981; font-weight: 700;">5 Tokens</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 1rem; background: #f8fafc; border-radius: 8px; border-left: 4px solid #8b5cf6;">
                        <span style="font-weight: 600; color: #334155;">Pocket Discovery</span>
                        <span style="color: #10b981; font-weight: 700;">10 Tokens</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 1rem; background: #f8fafc; border-radius: 8px; border-left: 4px solid #ec4899;">
                        <span style="font-weight: 600; color: #334155;">Hit Screening</span>
                        <span style="color: #10b981; font-weight: 700;">15 Tokens</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 1rem; background: #f8fafc; border-radius: 8px; border-left: 4px solid #ef4444;">
                        <span style="font-weight: 600; color: #334155;">Molecular Docking</span>
                        <span style="color: #10b981; font-weight: 700;">20 Tokens</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 1rem; background: #f8fafc; border-radius: 8px; border-left: 4px solid #f59e0b;">
                        <span style="font-weight: 600; color: #334155;">ADMET Prediction</span>
                        <span style="color: #10b981; font-weight: 700;">20 Tokens</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 1rem; background: #f8fafc; border-radius: 8px; border-left: 4px solid #10b981;">
                        <span style="font-weight: 600; color: #334155;">Lead Optimization</span>
                        <span style="color: #10b981; font-weight: 700;">25 Tokens</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; padding: 1rem; background: #f8fafc; border-radius: 8px; border-left: 4px solid #06b6d4;">
                        <span style="font-weight: 600; color: #334155;">Formulation Design</span>
                        <span style="color: #10b981; font-weight: 700;">30 Tokens</span>
                    </div>
                </div>
            </div>
</main>'''
        
        new_billing_content = closing_main_pattern.sub(pricing_guide, billing_content)
        with open(billing_file, 'w', encoding='utf-8') as f:
            f.write(new_billing_content)
        print("Updated billing.html with token usage guide.")

print("All UI updates complete.")
