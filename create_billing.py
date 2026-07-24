import os

template_dir = 'd:/Zerokost/Biologics Discovery -v4/frontend/templates'
dashboard_path = os.path.join(template_dir, 'dashboard.html')
billing_path = os.path.join(template_dir, 'billing.html')

with open(dashboard_path, 'r', encoding='utf-8') as f:
    dashboard_content = f.read()

# Split at main-content
parts = dashboard_content.split('<main class="main-content fade-in">')
header_and_sidebar = parts[0]

billing_ui = '''<main class="main-content fade-in">
            <div class="content-header">
                <div>
                    <h1 style="color: #115e59; font-size: 2rem; font-weight: 800;">Billing & Tokens</h1>
                    <p style="color: #64748b; font-size: 1rem; margin-top: 0.5rem;">Manage your subscription and purchase additional compute tokens for the platform.</p>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin-top: 3rem; max-width: 900px; margin-left: auto; margin-right: auto;">
                
                <!-- Basic Tier -->
                <div style="background: white; border-radius: 16px; padding: 2.5rem; box-shadow: 0 4px 6px rgba(0,0,0,0.02); border: 1px solid rgba(16,185,129,0.15); display: flex; flex-direction: column; transition: transform 0.2s;">
                    <h3 style="color: #115e59; font-size: 1.5rem; margin-bottom: 0.5rem;">Starter Pack</h3>
                    <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1.5rem;">Perfect for individual researchers or small exploratory projects.</p>
                    <div style="font-size: 3rem; font-weight: 800; color: #10b981; margin-bottom: 2rem; display: flex; align-items: baseline;">
                        $999 <span style="font-size: 1rem; color: #94a3b8; font-weight: 500; margin-left: 0.5rem;">/ one-time</span>
                    </div>
                    <ul style="list-style: none; padding: 0; margin: 0; margin-bottom: 2.5rem; color: #475569; font-size: 1rem; flex-grow: 1;">
                        <li style="margin-bottom: 1rem; display: flex; align-items: center;"><i class="fas fa-check-circle" style="color: #10b981; margin-right: 0.75rem; font-size: 1.2rem;"></i> <span><strong>1,000</strong> Compute Tokens</span></li>
                        <li style="margin-bottom: 1rem; display: flex; align-items: center;"><i class="fas fa-check-circle" style="color: #10b981; margin-right: 0.75rem; font-size: 1.2rem;"></i> <span>Access to all basic modules</span></li>
                        <li style="margin-bottom: 1rem; display: flex; align-items: center;"><i class="fas fa-check-circle" style="color: #10b981; margin-right: 0.75rem; font-size: 1.2rem;"></i> <span>Standard Support</span></li>
                    </ul>
                    <button class="btn-primary" style="width: 100%; justify-content: center; padding: 1rem; font-size: 1.1rem; border-radius: 8px;" onclick="alert('Redirecting to secure payment gateway...')">Purchase Starter</button>
                </div>

                <!-- Pro Tier -->
                <div style="background: white; border-radius: 16px; padding: 2.5rem; box-shadow: 0 20px 40px rgba(16,185,129,0.15); border: 2px solid #10b981; display: flex; flex-direction: column; position: relative; transform: scale(1.02);">
                    <div style="position: absolute; top: -14px; left: 50%; transform: translateX(-50%); background: #10b981; color: white; padding: 0.4rem 1.5rem; border-radius: 20px; font-size: 0.85rem; font-weight: 800; letter-spacing: 1px;">RECOMMENDED</div>
                    <h3 style="color: #115e59; font-size: 1.5rem; margin-bottom: 0.5rem;">Pro Pack</h3>
                    <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1.5rem;">For enterprise labs and heavy computational workloads.</p>
                    <div style="font-size: 3rem; font-weight: 800; color: #10b981; margin-bottom: 2rem; display: flex; align-items: baseline;">
                        $4999 <span style="font-size: 1rem; color: #94a3b8; font-weight: 500; margin-left: 0.5rem;">/ one-time</span>
                    </div>
                    <ul style="list-style: none; padding: 0; margin: 0; margin-bottom: 2.5rem; color: #475569; font-size: 1rem; flex-grow: 1;">
                        <li style="margin-bottom: 1rem; display: flex; align-items: center;"><i class="fas fa-check-circle" style="color: #10b981; margin-right: 0.75rem; font-size: 1.2rem;"></i> <span><strong>50,000</strong> Compute Tokens</span></li>
                        <li style="margin-bottom: 1rem; display: flex; align-items: center;"><i class="fas fa-check-circle" style="color: #10b981; margin-right: 0.75rem; font-size: 1.2rem;"></i> <span>Priority Queue Processing</span></li>
                        <li style="margin-bottom: 1rem; display: flex; align-items: center;"><i class="fas fa-check-circle" style="color: #10b981; margin-right: 0.75rem; font-size: 1.2rem;"></i> <span>24/7 Dedicated Support</span></li>
                    </ul>
                    <button class="btn-primary" style="width: 100%; justify-content: center; padding: 1rem; font-size: 1.1rem; border-radius: 8px;" onclick="alert('Redirecting to secure payment gateway...')">Purchase Pro</button>
                </div>
            </div>
</main>
</div>
<script src="/static/js/main.js"></script>
</body>
</html>
'''

full_html = header_and_sidebar + billing_ui

# Set sidebar active state for billing
full_html = full_html.replace('class="sidebar-item active"', 'class="sidebar-item"')
full_html = full_html.replace('href="billing.html" class="sidebar-item"', 'href="billing.html" class="sidebar-item active"')

with open(billing_path, 'w', encoding='utf-8') as f:
    f.write(full_html)

print("Created billing.html")
