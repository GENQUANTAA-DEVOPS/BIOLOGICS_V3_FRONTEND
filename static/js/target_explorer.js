// Target Explorer Logic (Production Rewrite)

document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('target-search-btn');
    const searchInput = document.getElementById('target-search-input');
    const resultsContainer = document.getElementById('target-results');
    const viewerSection = document.getElementById('viewer-section');
    const modeRadios = document.querySelectorAll('input[name="search-mode"]');
    const hintBox = document.getElementById('supported-inputs-hint');

    let currentMode = 'target';

    if (modeRadios) {
        modeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                currentMode = e.target.value;
                if (currentMode === 'disease') {
                    searchInput.placeholder = "e.g. Breast Cancer, Malaria...";
                    if (hintBox) hintBox.style.display = 'none';
                } else {
                    searchInput.placeholder = "e.g. EGFR, 5CWZ";
                    if (hintBox) hintBox.style.display = 'block';
                }
            });
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const query = searchInput.value.trim();
            if (query) {
                if (currentMode === 'disease') {
                    performDiseaseSearch(query);
                } else {
                    performDiscovery(query);
                }
            }
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    if (currentMode === 'disease') {
                        performDiseaseSearch(query);
                    } else {
                        performDiscovery(query);
                    }
                }
            }
        });
    }

    async function performDiseaseSearch(query) {
        viewerSection.style.display = 'none';
        resultsContainer.innerHTML = `
            <div style="text-align: center; opacity: 0.8; margin-top: 2rem;" class="fade-in">
                <i class="fas fa-search-plus" style="font-size: 2rem; color: var(--primary-color);"></i>
                <p style="margin-top: 1rem; font-family: monospace; color: var(--primary-color);">[QUERYING KNOWLEDGE GRAPH] Identifying candidates for ${query}...</p>
                <div class="scanner-line" style="margin-top:20px; width:200px; margin-left:auto; margin-right:auto;"></div>
            </div>
        `;

        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        try {
            const response = await fetch(`${API_BASE_URL}/api/targets/search-disease`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({ query })
            });

            if (!response.ok) throw new Error("Search failed.");
            
            const targets = await response.json();
            
            if (!targets || targets.length === 0) {
                resultsContainer.innerHTML = `
                    <div style="padding: 1rem; background: rgba(239, 68, 68, 0.1); border: 1px solid var(--danger); text-align: center; border-radius: 8px;" class="fade-in">
                        <p style="color: var(--danger); margin: 0;">No candidates found for "${query}".</p>
                    </div>
                `;
                return;
            }

            // Render list
            let html = `<h4 style="color: var(--primary-color); margin-bottom: 1rem;">Found ${targets.length} Candidate(s)</h4>`;
            html += `<div style="display: flex; flex-direction: column; gap: 1rem;">`;
            
            targets.forEach((t, i) => {
                const score = t.intelligence_score || 0;
                const conf = t.evidence_confidence || 'N/A';
                html += `
                    <div class="glass-card" style="padding: 1rem; cursor: pointer; border-left: 4px solid ${score > 70 ? 'var(--success)' : '#facc15'};" onclick="document.getElementById('target-search-input').value='${t.uniprot_id || t.name}'; document.querySelector('input[value=\\'target\\']').click(); document.getElementById('target-search-btn').click();">
                        <div style="display: flex; justify-content: space-between; align-items: start;">
                            <div>
                                <h5 style="margin: 0; font-size: 1.1rem; color: var(--text-main);">${i+1}. ${t.name}</h5>
                                <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">${t.uniprot_id || 'Unknown ID'}</div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 1.25rem; font-weight: bold; color: ${score > 70 ? 'var(--success)' : '#facc15'};">${score}/100</div>
                                <div style="font-size: 0.7rem; color: var(--text-muted);">CONFIDENCE: ${conf}</div>
                            </div>
                        </div>
                    </div>
                `;
            });
            html += `</div>`;
            
            resultsContainer.innerHTML = html;

        } catch (error) {
            console.error(error);
            resultsContainer.innerHTML = `<div style="color: var(--danger);">${error.message}</div>`;
        }
    }

    async function performDiscovery(uniprotId) {
        // Reset View
        viewerSection.style.display = 'none';
        resultsContainer.innerHTML = `
            <div style="text-align: center; opacity: 0.8; margin-top: 2rem;" class="fade-in">
                <img src="https://upload.wikimedia.org/wikipedia/commons/2/23/DNA_Orbit_Animated.gif" width="100" style="filter: hue-rotate(90deg);">
                <p style="margin-top: 1rem; font-family: monospace; color: var(--primary-color);">[SCANNING UNIPROT] Accessing genomic databanks...</p>
                <div class="scanner-line" style="margin-top:20px; width:200px; margin-left:auto; margin-right:auto;"></div>
            </div>
        `;

        const token = localStorage.getItem('token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

        try {
            const response = await fetch(`${API_BASE_URL}/api/targets/discover/${encodeURIComponent(uniprotId)}`, {
                method: 'POST',
                headers: headers
            });

            if (response.status === 401) {
                if (window.handleUnauthorized) window.handleUnauthorized();
                throw new Error("Unauthorized: Please login first");
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Database query failed.");
            }

            const targetData = await response.json();
            displayDiscoveryResults(targetData);
            
            // Show prominent download button in search card
            const btnContainer = document.getElementById('download-btn-container');
            if (btnContainer) {
                const downloadId = targetData.uniprot_id || targetData._id || targetData.id;
                btnContainer.innerHTML = `
                    <button onclick="downloadTargetReport('${downloadId}')" class="btn-launch" style="width: 100%; justify-content: center; background: #0369a1; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); white-space: normal; height: auto; padding: 1rem; text-align: center;">
                        <i class="fas fa-file-pdf"></i> DOWNLOAD ${targetData.name} REPORT
                    </button>
                `;
            }
            
        } catch (error) {
            console.error('Error:', error);
            resultsContainer.innerHTML = `
                <div style="padding: 1rem; background: rgba(239, 68, 68, 0.1); border: 1px solid var(--danger); text-align: center; border-radius: 8px;" class="fade-in">
                    <p style="color: var(--danger); margin: 0; font-family: monospace;">[EXECUTION ERROR] ${error.message}</p>
                </div>
            `;
        }
    }

    function displayDiscoveryResults(targetData) {
        resultsContainer.innerHTML = '';
        
        const card = document.createElement('div');
        card.className = "glass-card card tech-border fade-in";
        card.style.position = 'relative';

        // Intelligence Summary Section
        let intelligenceHtml = '';
        if (targetData.intelligence_score !== undefined) {
            const pos = targetData.explainability?.positive || [];
            const neg = targetData.explainability?.negative || [];
            const mis = targetData.explainability?.missing || [];
            
            const breakdownHtml = Object.entries(targetData.intelligence_breakdown || {}).map(([key, val]) => `
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
                    <span style="color: var(--text-muted); font-size: 0.85rem;">${key}</span>
                    <span style="font-weight: bold; color: ${val > 70 ? 'var(--success)' : val > 30 ? '#facc15' : '#f87171'};">${val}</span>
                </div>
            `).join('');

            intelligenceHtml = `
                <div style="background: rgba(16, 185, 129, 0.05); border: 1px solid rgba(16, 185, 129, 0.2); border-radius: 8px; padding: 1.5rem; margin-top: 1.5rem;">
                    <div style="display: flex; justify-content: space-between; align-items: start; border-bottom: 1px solid rgba(16, 185, 129, 0.2); padding-bottom: 1rem; margin-bottom: 1rem;">
                        <div>
                            <h4 style="color: var(--success); margin: 0; font-size: 1.2rem;">TARGET INTELLIGENCE</h4>
                            <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem;">Evidence Confidence: <strong style="color: var(--text-main);">${targetData.evidence_confidence || 'N/A'}</strong></div>
                            <div style="font-size: 0.85rem; color: var(--text-muted);">Data Completeness: <strong style="color: var(--text-main);">${targetData.data_completeness || 0}%</strong></div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 2rem; font-weight: 800; color: ${targetData.intelligence_score > 70 ? 'var(--success)' : targetData.intelligence_score > 40 ? '#facc15' : '#f87171'};">${targetData.intelligence_score} <span style="font-size: 1rem; color: var(--text-muted); font-weight: normal;">/ 100</span></div>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">OVERALL SCORE</div>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                        <div>
                            <h5 style="color: var(--text-main); margin-bottom: 0.5rem; font-size: 0.9rem;">EVIDENCE BREAKDOWN</h5>
                            <div style="background: var(--background-dark); padding: 1rem; border-radius: 6px; border: 1px solid var(--border-color);">
                                ${breakdownHtml || '<div style="color: var(--text-muted); font-size: 0.85rem;">No features calculated</div>'}
                            </div>
                        </div>
                        <div>
                            <h5 style="color: var(--text-main); margin-bottom: 0.5rem; font-size: 0.9rem;">EXPLAINABILITY</h5>
                            <ul style="padding-left: 1.25rem; font-size: 0.85rem; color: #64748b; margin-bottom: 0;">
                                ${pos.map(p => `<li style="color: var(--success); margin-bottom: 0.25rem;">+ ${p}</li>`).join('')}
                                ${neg.map(n => `<li style="color: #facc15; margin-bottom: 0.25rem;">- ${n}</li>`).join('')}
                                ${mis.map(m => `<li style="color: var(--text-muted); margin-bottom: 0.25rem;">○ ${m}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                </div>
            `;
        }

        // Genomic Profile Section
        let sequenceHtml = '';
        if (targetData.sequence) {
             sequenceHtml = `
                <div style="margin-top: 1.5rem; background: var(--background-dark); padding: 1rem; border-radius: 8px; max-height: 150px; overflow-y: auto; overflow-x: hidden; border: 1px solid var(--border-color);">
                    <div style="color: var(--text-muted); font-size: 0.8rem; margin-bottom: 0.5rem; font-family: monospace;">// SEQUENCED AMINO ACIDS</div>
                    <div style="font-family: monospace; font-size: 0.85rem; color: #64748b; word-break: break-all; overflow-wrap: anywhere;">
                        ${targetData.sequence}
                    </div>
                </div>
             `;
        }

        // ChEMBL Ligands Section
        let ligandsHtml = '';
        if (targetData.known_ligands && targetData.known_ligands.length > 0) {
            const rows = targetData.known_ligands.map(ligand => `
                <tr style="border-bottom: 1px solid var(--border-color);">
                    <td style="padding: 0.75rem; color: var(--primary-color);">${ligand.molecule_chembl_id}</td>
                    <td style="padding: 0.75rem; color: var(--success); font-weight: 600;">${ligand.standard_type}</td>
                    <td style="padding: 0.75rem;">${ligand.standard_value} ${ligand.standard_units}</td>
                    <td style="padding: 0.75rem; font-family: monospace; font-size: 0.8rem; color: #64748b; max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${ligand.smiles}</td>
                </tr>
            `).join('');

            ligandsHtml = `
                <div style="margin-top: 2rem;">
                    <h4 style="color: var(--text-main); margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
                        Identified ChEMBL Binders (${targetData.known_ligands.length})
                    </h4>
                    <div class="table-wrapper">
                        <table style="width: 100%; border-collapse: collapse; text-align: left;">
                            <thead>
                                <tr>
                                    <th style="padding: 0.5rem; color: var(--text-muted); font-weight: 500; font-size: 0.85rem;">ChEMBL ID</th>
                                    <th style="padding: 0.5rem; color: var(--text-muted); font-weight: 500; font-size: 0.85rem;">Affinity Metric</th>
                                    <th style="padding: 0.5rem; color: var(--text-muted); font-weight: 500; font-size: 0.85rem;">Bioactivity</th>
                                    <th style="padding: 0.5rem; color: var(--text-muted); font-weight: 500; font-size: 0.85rem;">SMILES Signature</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rows}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }

        // PPI Interactome Section
        let ppiHtml = '';
        if (targetData.interaction_partners && targetData.interaction_partners.length > 0) {
            const ppiRows = targetData.interaction_partners.map(p => `
                 <div style="background: rgba(14, 165, 233, 0.05); border: 1px solid rgba(14, 165, 233, 0.2); padding: 0.75rem; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <div>
                        <span style="font-weight: bold; color: var(--primary-color);">${p.symbol}</span>
                        <span style="font-size: 0.7rem; color: var(--text-muted); margin-left: 0.5rem;">(${p.method})</span>
                        <div style="font-size: 0.65rem; color: #64748b;">${p.type}</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 0.8rem; font-weight: bold; color: ${p.score > 0.8 ? 'var(--success)' : '#facc15'}">${(p.score * 100).toFixed(0)}%</div>
                        <div style="font-size: 0.6rem; color: var(--text-muted);">STRING SCORE</div>
                    </div>
                 </div>
            `).join('');

            ppiHtml = `
                <div style="margin-top: 2rem;">
                    <h4 style="color: var(--text-main); margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; display: flex; justify-content: space-between;">
                        PPI Interactome Mapping <span style="font-size: 0.7rem; color: #64748b; font-weight: normal;">(STRING BENCHMARK)</span>
                    </h4>
                    <div class="ppi-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 0.75rem;">
                        ${ppiRows}
                    </div>
                </div>
            `;
        }

        // Helper functions for Multiomics rendering
        const renderList = (items, key) => {
            if (!items || items.length === 0) return '<li style="color: #94a3b8;">No data available.</li>';
            return items.map(i => {
                const text = i[key] || i.accession || i.sra_id || i.geo_id || i.pride_id || 'Untitled Dataset';
                return `<li style="margin-bottom: 0.25rem;">${text}</li>`;
            }).join('');
        };
        
        let multiomicsHtml = `
            <div style="margin-top: 2rem; background: var(--background-dark); border-radius: 8px; border: 1px solid var(--border-color); overflow: hidden;">
                <div style="display: flex; overflow-x: auto; border-bottom: 1px solid var(--border-color); background: rgba(0,0,0,0.02);" id="mo-tabs-header">
                    <button class="mo-tab active" data-target="mo-gen" style="padding: 0.75rem 1rem; border: none; background: transparent; color: var(--primary-color); font-weight: 600; border-bottom: 2px solid var(--primary-color); cursor: pointer;"><i class="fas fa-dna"></i> Genomics</button>
                    <button class="mo-tab" data-target="mo-path" style="padding: 0.75rem 1rem; border: none; background: transparent; color: var(--text-muted); font-weight: 600; border-bottom: 2px solid transparent; cursor: pointer;"><i class="fas fa-project-diagram"></i> Pathways</button>
                    <button class="mo-tab" data-target="mo-imm" style="padding: 0.75rem 1rem; border: none; background: transparent; color: var(--text-muted); font-weight: 600; border-bottom: 2px solid transparent; cursor: pointer;"><i class="fas fa-shield-alt"></i> Immunology</button>
                    <button class="mo-tab" data-target="mo-pro" style="padding: 0.75rem 1rem; border: none; background: transparent; color: var(--text-muted); font-weight: 600; border-bottom: 2px solid transparent; cursor: pointer;"><i class="fas fa-vial"></i> Proteomics</button>
                    <button class="mo-tab" data-target="mo-clin" style="padding: 0.75rem 1rem; border: none; background: transparent; color: var(--text-muted); font-weight: 600; border-bottom: 2px solid transparent; cursor: pointer;"><i class="fas fa-heartbeat"></i> Clinical</button>
                </div>
                
                <div style="padding: 1rem; max-height: 250px; overflow-y: auto;">
                    <div id="mo-gen" class="mo-content" style="display: block;">
                        <h5 style="color: var(--text-main); margin-bottom: 0.5rem;">SRA & GEO Datasets</h5>
                        <ul style="padding-left: 1.5rem; font-size: 0.85rem; color: #64748b;">
                            ${renderList(targetData.genomics_datasets, 'title')}
                        </ul>
                    </div>
                    <div id="mo-path" class="mo-content" style="display: none;">
                        <h5 style="color: var(--text-main); margin-bottom: 0.5rem;">Reactome Pathways</h5>
                        <ul style="padding-left: 1.5rem; font-size: 0.85rem; color: #64748b;">
                            ${renderList(targetData.pathways, 'name')}
                        </ul>
                    </div>
                    <div id="mo-imm" class="mo-content" style="display: none;">
                        <h5 style="color: var(--text-main); margin-bottom: 0.5rem;">IEDB Epitopes</h5>
                        <ul style="padding-left: 1.5rem; font-size: 0.85rem; color: #64748b;">
                            ${targetData.epitopes && targetData.epitopes.length > 0 ? targetData.epitopes.map(e => `<li style="margin-bottom: 0.25rem;">[${e.type}] ${e.sequence} (Assay: ${e.assay})</li>`).join('') : '<li style="color: #94a3b8;">No epitopes found.</li>'}
                        </ul>
                    </div>
                    <div id="mo-pro" class="mo-content" style="display: none;">
                        <h5 style="color: var(--text-main); margin-bottom: 0.5rem;">PRIDE Mass Spec Evidence</h5>
                        <ul style="padding-left: 1.5rem; font-size: 0.85rem; color: #64748b;">
                            ${renderList(targetData.proteomics_datasets, 'title')}
                        </ul>
                    </div>
                    <div id="mo-clin" class="mo-content" style="display: none;">
                        <h5 style="color: var(--text-main); margin-bottom: 0.5rem;">ClinVar Variants</h5>
                        <ul style="padding-left: 1.5rem; font-size: 0.85rem; color: #64748b;">
                            ${targetData.clinical_variants && targetData.clinical_variants.length > 0 ? targetData.clinical_variants.map(c => `<li style="margin-bottom: 0.25rem;"><strong>${c.title}</strong> - ${c.clinical_significance}</li>`).join('') : '<li style="color: #94a3b8;">No clinical variants found.</li>'}
                        </ul>
                    </div>
                </div>
            </div>
        `;

        card.innerHTML = `
            <div class="card-header" style="margin-bottom: 0; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h3 style="font-size: 1.5rem; font-weight: 600; color: var(--text-main); margin: 0;">${targetData.name}</h3>
                    <span style="background: rgba(14, 165, 233, 0.1); color: var(--primary-color); padding: 0.25rem 0.75rem; border-radius: 4px; font-weight: bold; font-family: monospace; margin-top: 0.5rem; display: inline-block;">
                        ${targetData.uniprot_id || 'UNKNOWN'}
                    </span>
                </div>
            </div>
            <p style="color: var(--text-muted); margin-top: 0.5rem; font-size: 0.95rem;">${targetData.description || 'Protein signature retrieved.'}</p>
            ${intelligenceHtml}
        `;

        resultsContainer.appendChild(card);
        
        // Render Multiomics Tabs Below the 3D Viewer Container
        const moContainer = document.getElementById('multiomics-results');
        if (moContainer) {
            moContainer.innerHTML = `
                ${multiomicsHtml}
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 1.5rem;">
                    <div>${sequenceHtml}</div>
                    <div>${ppiHtml}</div>
                </div>
                ${ligandsHtml}
            `;
            
            // Add Event Listeners for Multiomics Tabs
            const tabs = moContainer.querySelectorAll('.mo-tab');
            const contents = moContainer.querySelectorAll('.mo-content');
            
            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    tabs.forEach(t => {
                        t.classList.remove('active');
                        t.style.borderBottomColor = 'transparent';
                        t.style.color = 'var(--text-muted)';
                    });
                    tab.classList.add('active');
                    tab.style.borderBottomColor = 'var(--primary-color)';
                    tab.style.color = 'var(--primary-color)';
                    
                    contents.forEach(c => c.style.display = 'none');
                    
                    const targetId = tab.getAttribute('data-target');
                    moContainer.querySelector('#' + targetId).style.display = 'block';
                });
            });
        }
        
        // Trigger generic 3DMol Rendering Pipeline
        render3DStructure(targetData);
    }

    function render3DStructure(targetData) {
        const container = document.getElementById('mol-viewer');
        const titleHeader = document.querySelector('#viewer-section h3');
        const sourceBadge = document.querySelector('#viewer-section .badge');

        const _3Dmol = window.$3Dmol || window['3Dmol'];
        if (viewerSection) viewerSection.style.display = 'flex';
        
        // UI Feedback: Show loading in viewer
        if (container) {
            container.innerHTML = `
                <div style="display:flex; justify-content:center; align-items:center; height:100%; color:#94a3b8; flex-direction:column; font-family:monospace;">
                    <div style="font-size:2rem; margin-bottom:1rem;">🧬</div>
                    <div>[ACQUIRING_STRUCTURE] Resolving 3D coordinates...</div>
                </div>
            `;
        }

        let structureLoaded = false;
        const pdbIds = targetData.pdb_ids || [];

        const tryLoadPDB = async () => {
            for (const pid of pdbIds) {
                if (structureLoaded) return;
                console.info(`[Probing RCSB] Checking structure: ${pid}`);
                // Note: 404s in the console here are EXPECTED and handled by the discovery engine fallback.
                try {
                    // Try PDB format first
                    let pdbRes = await fetch(`https://files.rcsb.org/download/${pid}.pdb`);
                    if (pdbRes.ok) {
                        const pdbData = await pdbRes.text();
                        if (typeof _3Dmol === 'undefined') {
                            console.error("[CRITICAL] 3Dmol library is not defined. Check script tags.");
                            throw new Error("3D Visualization library not loaded.");
                        }
                        console.info(`[3Dmol] Initializing viewer. Container: ${container.offsetWidth}x${container.offsetHeight}`);
                        container.innerHTML = '';
                        const viewer = _3Dmol.createViewer($(container), { backgroundColor: '#f8fafc', preserveDrawingBuffer: true });
                        window.molViewerInstance = viewer;
                        viewer.addModel(pdbData, "pdb");
                        viewer.setStyle({}, { cartoon: { color: 'spectrum' } });
                        viewer.zoomTo();
                        viewer.center({});
                        viewer.render();
                        viewer.spin(true);
                        setTimeout(() => { viewer.resize(); viewer.zoomTo(); viewer.center({}); }, 500);
                        structureLoaded = true;
                        if (titleHeader) titleHeader.innerText = `>>> MOLECULAR_VISUALIZATION_MODULE [${pid}]`;
                        console.info(`Successfully loaded PDB: ${pid}`);
                        return;
                    } else {
                        // Fallback to CIF format
                        let cifRes = await fetch(`https://files.rcsb.org/download/${pid}.cif`);
                        if (cifRes.ok) {
                            const cifData = await cifRes.text();
                            if (typeof _3Dmol === 'undefined') {
                                throw new Error("3D Visualization library not loaded.");
                            }
                            container.innerHTML = '';
                            const viewer = _3Dmol.createViewer($(container), { backgroundColor: '#f8fafc', preserveDrawingBuffer: true });
                        window.molViewerInstance = viewer;
                            viewer.addModel(cifData, "cif");
                            viewer.setStyle({}, { cartoon: { color: 'spectrum' } });
                            viewer.zoomTo();
                            viewer.center({});
                            viewer.render();
                            viewer.spin(true);
                            setTimeout(() => { viewer.resize(); viewer.zoomTo(); viewer.center({}); }, 500);
                            structureLoaded = true;
                            if (titleHeader) titleHeader.innerText = `>>> MOLECULAR_VISUALIZATION_MODULE [${pid} (CIF)]`;
                            console.info(`Successfully loaded CIF: ${pid}`);
                            return;
                        }
                    }
                } catch (e) {
                    console.warn(`Retry path for ${pid} failed, skipping...`);
                }
            }

            // Fallback to AlphaFold if all PDBs fail or none exist
            if (!structureLoaded && targetData.alphafold_url) {
                console.info("Falling back to AlphaFold...");
                try {
                    const res = await fetch(targetData.alphafold_url);
                    if (res.ok) {
                        const data = await res.text();
                        if (typeof _3Dmol === 'undefined') {
                            throw new Error("3D Visualization library not loaded.");
                        }
                        container.innerHTML = '';
                        const viewer = _3Dmol.createViewer($(container), { backgroundColor: '#f8fafc', preserveDrawingBuffer: true });
                        window.molViewerInstance = viewer;
                        const plddtToColor = function(atom) {
                            if (atom.b > 90) return '#0053D6';
                            if (atom.b > 70) return '#65CBF3';
                            if (atom.b > 50) return '#FFE000';
                            return '#FF7D45';
                        };
                        viewer.addModel(data, "pdb");
                        viewer.setStyle({}, { cartoon: { colorfunc: plddtToColor } });
                        viewer.zoomTo();
                        viewer.center({});
                        viewer.render();
                        viewer.spin(true);
                        setTimeout(() => { viewer.resize(); viewer.zoomTo(); viewer.center({}); }, 500);
                        structureLoaded = true;
                        if (titleHeader) titleHeader.innerText = `>>> MOLECULAR_VISUALIZATION_MODULE [ALPHAFOLD]`;
                    }
                } catch (e) {
                    console.error("AlphaFold load failed:", e);
                }
            }

            if (!structureLoaded) {
                container.innerHTML = `
                    <div style="display:flex; justify-content:center; align-items:center; height:100%; color:#f87171; flex-direction:column; background: #020617; border-radius: 8px; font-family: monospace; text-align: center; padding: 2rem;">
                        <div style="font-size:3rem; margin-bottom:1rem;">⚠️</div>
                        <div>[CRITICAL_ERROR] No 3D topology available for this target.</div>
                        <div style="font-size:0.8rem; margin-top:0.5rem; opacity:0.7;">Structural matrices were not found in RCSB PDB or AlphaFold DB.</div>
                    </div>
                `;
            }
        };

        tryLoadPDB();
    }
});

async function downloadTargetReport(targetId) {
    if (!targetId || targetId === 'undefined' || targetId === 'null') {
        alert("Wait for discovery to complete before generating the report.");
        return;
    }
    
    console.log(`[Report] Generating target intelligence for: ${targetId} and redirecting to registry`);
    try {
        let imageData = null;
        if (window.molViewerInstance) {
            try {
                // Get Base64 image from 3Dmol viewer
                imageData = window.molViewerInstance.pngURI();
            } catch (err) {
                console.error("Failed to capture 3D structure image:", err);
            }
        }

        const response = await fetch(`${API_BASE_URL}/api/targets/${targetId}/report`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ image_data: imageData })
        });
        
        if (!response.ok) throw new Error("Failed to generate report");
        
        // Discard blob so it doesn't download directly (the backend saves it to registry)
        await response.blob();
        
        // Redirect to registry
        window.location.href = 'data_registry.html';
        
    } catch (e) {
        console.error(e);
        alert("Error exporting report: " + e.message);
    }
}
