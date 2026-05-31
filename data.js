// AI Project Brain Map — Data Model
// Hierarchy + content for the interactive map.

(function(){
const CATEGORIES = {
  root:       { hue: 50,  label: 'Origin',                    accent: 'oklch(0.88 0.10 80)' },
  industrial: { hue: 200, label: 'Industrial Policy',         accent: 'oklch(0.78 0.13 200)' },
  porter:     { hue: 320, label: 'Strategic Placement',       accent: 'oklch(0.78 0.13 320)' },
  valuechain: { hue: 75,  label: 'AI Value Chain',            accent: 'oklch(0.84 0.13 80)'  },
  policy:     { hue: 145, label: 'Policy & Execution',        accent: 'oklch(0.80 0.13 145)' },
};

const STATUSES = {
  'deep-research':   { label: 'Deep Research',   dot: 'oklch(0.72 0.18 290)' },
  'data-collection': { label: 'Data Collection', dot: 'oklch(0.78 0.14 210)' },
  'in-progress':     { label: 'In Progress',     dot: 'oklch(0.82 0.13 75)'  },
  'complete':        { label: 'Complete',        dot: 'oklch(0.78 0.14 150)' },
};

// Reference helper
const ref = (id, title, authors, year, venue, type='paper') => ({
  id, title, authors, year, venue, type
});

const TREE = {
  id: 'root',
  label: 'AI Project: Strategic Intervention',
  subtitle: 'Origin — The AI Race',
  category: 'root',
  side: 'center',
  status: 'in-progress',
  objective: 'Frame a coherent argument for state action across the AI value chain, anchored in industrial policy theory and Israel\'s specific national advantages.',
  context: 'The project explores the shift from market neutrality to strategic intervention across the full AI value chain, focusing on Israel\'s national advantage and the asymmetric risks of inaction.',
  risks: [
    'Scope creep: the value chain touches every adjacent policy area.',
    'Framing too theoretical to produce actionable recommendations.',
    'Drift from Israel-specific posture into generic policy advice.'
  ],
  references: [
    ref('r-00', 'The Entrepreneurial State: Debunking Public vs. Private Sector Myths', 'Mariana Mazzucato', 2013, 'Anthem Press', 'book'),
    ref('r-01', 'Industrial Policy for the Twenty-First Century', 'Dani Rodrik', 2004, 'KSG Working Paper', 'paper'),
  ],
  children: [
    // ────────────────────────────────────────────────────────────────
    {
      id: 't1',
      label: 'Industrial Policy & Justification',
      category: 'industrial',
      side: 'left',
      status: 'deep-research',
      objective: 'Establish a defensible theoretical basis for why selective intervention beats market neutrality in the AI era.',
      context: 'Understanding why intervention is justifiable over traditional market neutrality — when externalities, coordination failures, and security-of-supply dynamics dominate.',
      risks: [
        'Conflating different schools of industrial policy.',
        'Failing to address standard public-choice critiques.'
      ],
      references: [
        ref('r-10', 'Industrial Policy for the Twenty-First Century', 'Dani Rodrik', 2004, 'Harvard KSG', 'paper'),
        ref('r-11', 'The Entrepreneurial State', 'Mariana Mazzucato', 2013, 'Anthem Press', 'book'),
        ref('r-12', 'The New Economics of Industrial Policy', 'Réka Juhász, Nathan Lane', 2024, 'Annual Review of Economics', 'paper'),
      ],
      children: [
        {
          id: 't1-1', label: 'History of Industrial Policy', category: 'industrial', side: 'left',
          status: 'complete',
          objective: 'Trace the arc from Hamilton & List through East Asian developmental states to the current revival.',
          context: 'A synthesis of two centuries of intervention case studies — what worked, what failed, and what conditions distinguished them.',
          risks: ['Cherry-picking success stories.', 'Survivorship bias in developmental-state literature.'],
          references: [
            ref('r-110','Asia\'s Next Giant: South Korea and Late Industrialization','Alice Amsden',1989,'Oxford University Press','book'),
            ref('r-111','Governing the Market','Robert Wade',1990,'Princeton University Press','book'),
            ref('r-112','How Asia Works','Joe Studwell',2013,'Profile Books','book'),
            ref('r-113','National System of Political Economy','Friedrich List',1841,'Translation: Lloyd 1909','book'),
          ]
        },
        {
          id: 't1-2', label: 'Global Return of Interest', category: 'industrial', side: 'left',
          status: 'data-collection',
          objective: 'Map the post-2020 wave of industrial policy across the US, EU, China, Japan, and Korea.',
          context: 'Four phases mark the reversal of the market-neutrality consensus. 1980s–2000s — Washington Consensus (Williamson 1989): privatisation, deregulation, free trade. 2008–2016 — post-crisis caution; green industrial policy re-emerges with selective state investment in clean energy. 2017–2021 — tech-nationalism awakens; US–China rivalry spurs chip controls and the first national AI strategies. 2022–2026 — full AI industrial policy: CHIPS Acts, AI Action Plans, sovereign AI, with compute, models, and data all contested. 60+ national AI strategies adopted.',
          risks: ['Quickly outdated as legislation evolves.','Heterogeneous instruments hard to compare on a single axis.'],
          references: [
            ref('r-120','CHIPS and Science Act of 2022','U.S. Congress',2022,'Public Law 117-167','policy'),
            ref('r-121','European Chips Act','European Commission',2023,'Regulation (EU) 2023/1781','policy'),
            ref('r-122','The Return of Industrial Policy in Data','S. Evenett et al.',2024,'IMF Working Paper','paper'),
            ref('r-123','Industrial Policy in the 21st Century','Aiginger & Rodrik',2020,'Journal of Industry, Competition and Trade','paper'),
          ]
        },
        {
          id: 't1-3', label: 'Benefits & Risks Matrix', category: 'industrial', side: 'left',
          status: 'in-progress',
          objective: 'Build a structured matrix weighing externality capture, scale economies, and security gains against capture, rent-seeking, and fiscal cost.',
          context: 'Justifications (deck slide 4): externalities & economies of scale (AI R&D spillovers are non-rival; under-provision is predictable); coordination failures (compute, data, talent, applications must scale together); geopolitical & security imperatives (dual-use models, export controls); first-mover advantages & lock-in (network effects compound; late movers face structural disadvantage). Set against the risks below.',
          risks: ['Incomplete information leads to selection of wrong sectors / sub-optimal policies; capture by interest groups.','High fiscal costs without clear sunset clauses risk wasteful spending.','Reallocation of factors to non-competitive sectors far from the global frontier.','Subsidy dependency erodes competitive discipline of recipient firms.','Fragmentation: multiple ministries pursuing parallel AI strategies without a lead agency (cf. Egypt 2004–11 IP failure).','Geopolitical blowback & retaliation; small open economies disproportionately exposed.'],
          references: [
            ref('r-130','Pick the Right Battles: A New Framework for Industrial Policy','Réka Juhász et al.',2023,'NBER Working Paper 31980','paper'),
            ref('r-131','Government as Venture Capitalist','Josh Lerner',2009,'Princeton University Press','book'),
          ]
        },
      ]
    },
    // ────────────────────────────────────────────────────────────────
    {
      id: 't2',
      label: 'Strategic Placement — Porter\'s Theory',
      category: 'porter',
      side: 'left',
      status: 'deep-research',
      objective: 'Apply national competitive advantage theory to identify where Israel can sustainably win — and where it cannot.',
      context: 'Ensuring interventions target sustainable, high-leverage sectors rather than wasteful picking of winners.',
      risks: ['Porter\'s diamond is dated; needs supplementing.', 'Risk of post-hoc rationalization for existing strengths.'],
      references: [
        ref('r-20','The Competitive Advantage of Nations','Michael E. Porter',1990,'Free Press','book'),
      ],
      children: [
        {
          id: 't2-1', label: 'National Advantage Theory', category: 'porter', side: 'left',
          status: 'complete',
          objective: 'Reconstruct Porter\'s diamond — factor conditions, demand, related industries, firm strategy — for the AI context.',
          context: 'Layered with modern updates: GVC integration, cluster theory, and the role of standards and platforms.',
          risks: ['Porter framework predates platform economics.'],
          references: [
            ref('r-210','The Competitive Advantage of Nations','Michael E. Porter',1990,'Free Press','book'),
            ref('r-211','Clusters and the New Economics of Competition','Michael E. Porter',1998,'Harvard Business Review','paper'),
            ref('r-212','Innovation and the National Diamond','Solvell & Birkinshaw',2000,'Industrial and Corporate Change','paper'),
          ]
        },
        {
          id: 't2-2', label: 'Identifying Intervention Points', category: 'porter', side: 'left',
          status: 'data-collection',
          objective: 'Develop screening criteria for "right places to intervene" — bottlenecks with high leverage and credible national advantage.',
          context: 'Combines value chain analysis with strategic vulnerability assessment.',
          risks: ['Political capture of selection process.'],
          references: [
            ref('r-220','Where to Place the Bet: Targeted Industrial Policy','OECD',2023,'OECD Policy Paper','policy'),
            ref('r-221','Strategic Trade Theory and the New International Economics','Paul Krugman',1986,'MIT Press','book'),
          ]
        },
        {
          id: 't2-3', label: 'High-Risk vs. High-Reward Zones', category: 'porter', side: 'left',
          status: 'in-progress',
          objective: 'Map intervention candidates onto a risk-reward grid, with attention to fiscal cost and time-to-impact.',
          context: 'Outputs a defensible portfolio rather than a single bet.',
          risks: ['Estimating reward distributions for frontier tech is speculative.'],
          references: [
            ref('r-230','Mission-Oriented Innovation Policy','Mariana Mazzucato',2018,'Industrial and Corporate Change','paper'),
            ref('r-231','The Logic of Strategic Investment','Brandenburger & Nalebuff',1996,'HBR','paper'),
          ]
        },
      ]
    },
    // ────────────────────────────────────────────────────────────────
    {
      id: 't3',
      label: '5-Layer AI Value Chain',
      subtitle: 'Israel relative advantage focus',
      category: 'valuechain',
      side: 'right',
      status: 'deep-research',
      objective: 'Decompose the AI stack into five intervention layers and assess Israel\'s position on each.',
      context: 'A layer-by-layer audit of the AI value chain, with explicit advantage and bottleneck calls for the Israeli ecosystem.',
      risks: ['Layer boundaries are blurring (e.g. model + application convergence).'],
      references: [
        ref('r-30','The AI Index Report 2024','Stanford HAI',2024,'Stanford University','report'),
        ref('r-31','State of AI Report 2024','Benaich & Hogarth',2024,'stateof.ai','report'),
      ],
      children: [
        {
          id: 't3-1', label: 'L1 — Compute & Chips', category: 'valuechain', side: 'right',
          status: 'deep-research',
          objective: 'Assess Israel\'s position in hardware: fabrication is out of reach; fabless edge-design and accelerators are open.',
          context: 'The most contested and state-directed layer. USA: CHIPS Act ($52B) + 74% of global GPU cluster performance. China: $56B public AI spend 2025. EU: €43B Chips Act targeting 20% global share by 2030. Gulf: Saudi PIF $100B+ data centre pipeline, UAE\'s G42 partnerships with Microsoft, OpenAI, Nvidia.',
          risks: [
            'Export control regimes shift the answer overnight.',
            'Capital intensity of fabs ($10–20B each) is prohibitive.',
            'Geopolitical exposure as small open economy in great-power AI rivalry.'
          ],
          references: [
            ref('r-310','Chip War: The Fight for the World\'s Most Critical Technology','Chris Miller',2022,'Scribner','book'),
            ref('r-311','The Semiconductor Supply Chain','Antonio Varas et al.',2021,'BCG / SIA','report'),
            ref('r-312','Compute Trends Across Three Eras of Machine Learning','Sevilla et al.',2022,'arXiv:2202.05924','paper'),
            ref('r-313','CHIPS and Science Act of 2022','U.S. Congress',2022,'Public Law 117-167','policy'),
            ref('r-314','European Chips Act','European Commission',2023,'Regulation (EU) 2023/1781','policy'),
            ref('r-315','US AI Action Plan','U.S. White House',2025,'Executive Order','policy'),
          ],
          children: [
            {
              id: 't3-1a', label: 'Raw Material Inputs', category: 'valuechain', side: 'right',
              status: 'data-collection',
              objective: 'Map dependencies on critical minerals and specialty inputs upstream of fabrication.',
              context: 'Rare earths, cobalt, lithium, gallium, germanium, indium. Silicon wafers (ultra-pure polysilicon). Specialty gases — NF₃, WF₆, silane. Photoresists, copper, tungsten, tantalum for interconnects.',
              risks: ['Concentration in a small number of supplier countries.','Export-control exposure for gallium and germanium.'],
              references: [
                ref('r-31a1','Critical Materials for Semiconductors','USGS',2023,'Mineral Commodity Summaries','report'),
                ref('r-31a2','Securing Semiconductor Supply Chains','OECD',2023,'OECD Policy Paper','policy'),
              ]
            },
            {
              id: 't3-1b', label: 'Fabrication Infrastructure', category: 'valuechain', side: 'right',
              status: 'complete',
              objective: 'Confirm Israel cannot credibly enter leading-edge fab; identify upstream and downstream adjacencies it can.',
              context: 'ISO Class 1–5 clean rooms for sub-10nm processes. Foundries (TSMC, Samsung, Intel) at $10–20B capex per fab. Advanced packaging (CoWoS, HBM stacking) increasingly the strategic bottleneck. Metrology and inspection equipment.',
              risks: ['Fab capex prohibitive for IL fiscal footprint.','Workforce density unmatched.'],
              references: [
                ref('r-31b1','Advanced Packaging Roadmap','SEMI',2024,'SEMI Industry Report','report'),
                ref('r-31b2','TSMC: How Taiwan Built the World\'s Most Important Company','Various',2023,'Multiple','paper'),
              ]
            },
            {
              id: 't3-1c', label: 'Equipment & Tooling', category: 'valuechain', side: 'right',
              status: 'data-collection',
              objective: 'Identify niche tooling segments where Israeli precision-engineering firms have a credible play.',
              context: 'EUV lithography (ASML monopoly) at $200M+ per machine. DUV systems. Etch & deposition (Applied Materials, Lam Research, Tokyo Electron). CMP equipment. Wafer-handling automation.',
              risks: ['Single points of failure in ASML and US toolmakers.'],
              references: [
                ref('r-31c1','The Lithography Wars','ASML / Various',2023,'Industry Analysis','report'),
                ref('r-31c2','Semiconductor Equipment Market Outlook','SEMI',2024,'SEMI Report','report'),
              ]
            },
            {
              id: 't3-1d', label: 'Chip Design', category: 'valuechain', side: 'right',
              status: 'deep-research',
              objective: 'Anchor the Israeli play in fabless design — accelerators, networking silicon, custom ASICs.',
              context: 'EDA software (Synopsys, Cadence, Mentor — US near-monopoly). IP cores (ARM, RISC-V, x86). Hyperscaler ASICs (Google TPU, AWS Trainium, Apple Silicon). Israel has deep talent here via Habana, Mobileye, and the 8200 design diaspora.',
              risks: ['EDA tool access is an export-control chokepoint.','Talent acquired by US firms before national IP forms.'],
              references: [
                ref('r-31d1','The Fabless Semiconductor Industry Model','GSA',2023,'Global Semiconductor Alliance','report'),
                ref('r-31d2','Israel\'s Chip Design Ecosystem','IIA',2024,'Israel Innovation Authority','report'),
                ref('r-31d3','RISC-V: An Open Architecture','Patterson et al.',2017,'Communications of the ACM','paper'),
              ]
            },
            {
              id: 't3-1e', label: 'Compute Cluster Assembly', category: 'valuechain', side: 'right',
              status: 'in-progress',
              objective: 'Understand cluster-level export controls and the role of system integrators for sovereign compute.',
              context: 'Server manufacturing, rack integration, thermal management. Interconnects: NVLink, InfiniBand for GPU-to-GPU within clusters. Export-controlled at the system level, not just the chip.',
              risks: ['Cluster-level export controls now bind even when individual chips are permitted.'],
              references: [
                ref('r-31e1','BIS Advanced Computing Export Controls','U.S. Commerce',2024,'Federal Register','policy'),
                ref('r-31e2','NVLink and Cluster Interconnect Design','Nvidia',2024,'Technical Whitepaper','report'),
              ]
            },
            {
              id: 't3-1f', label: 'Data Centers', category: 'valuechain', side: 'right',
              status: 'data-collection',
              objective: 'Audit Israeli siting, grid capacity, and the regulatory pathway for hyperscale AI campuses.',
              context: 'Real estate and permitting. Substations and transformers with 18–24 month lead times. Cooling — air, liquid, immersion. Fiber backbone connectivity. Physical security.',
              risks: ['Land scarcity and security zoning.','Substation lead times trail compute demand by 12–24 months.'],
              references: [
                ref('r-31f1','Hyperscale Data Center Trends','Synergy Research',2024,'Industry Report','report'),
                ref('r-31f2','Grid Connection Constraints for AI Compute','IEA',2024,'IEA Working Paper','paper'),
              ]
            },
            {
              id: 't3-1g', label: 'Energy', category: 'valuechain', side: 'right',
              status: 'deep-research',
              objective: 'Quantify the energy and water envelope of a sovereign compute strategy in a grid- and water-constrained country.',
              context: 'Electricity supply, grid connection, cost per MWh. Source mix — fossil vs. renewable, carbon intensity increasingly regulated. PPAs with utilities. On-site generation (Microsoft–Constellation nuclear deal as template). PUE as competitive metric. Water consumption a regulatory flashpoint in water-scarce regions like Israel.',
              risks: ['Water scarcity binds cooling design.','Carbon intensity may trigger trade restrictions on AI compute.'],
              references: [
                ref('r-31g1','Electricity 2024: Analysis and Forecast to 2026','IEA',2024,'IEA Report','report'),
                ref('r-31g2','The Power Hungry Bottleneck','Goldman Sachs Research',2024,'GS Research','report'),
                ref('r-31g3','Microsoft–Constellation Three Mile Island Deal','Constellation Energy',2024,'Press Release','report'),
              ]
            },
            {
              id: 't3-1h', label: 'Optimization & SW–HW Interface', category: 'valuechain', side: 'right',
              status: 'in-progress',
              objective: 'Position inference optimization and hardware-aware training as a high-value Israeli wedge.',
              context: 'Compilers and kernel optimization — CUDA (Nvidia monopoly), ROCm (AMD), oneAPI (Intel). Quantization, pruning, distillation. Hardware-aware training. Benchmarking — MLPerf, FLOP/s standards.',
              risks: ['CUDA lock-in narrows portability.','Compiler talent extremely thin globally.'],
              references: [
                ref('r-31h1','MLPerf Inference Benchmark Suite','MLCommons',2024,'mlcommons.org','report'),
                ref('r-31h2','Efficient Methods and Hardware for Deep Learning','Han et al.',2017,'Stanford PhD Thesis','paper'),
              ]
            },
          ]
        },
        {
          id: 't3-2', label: 'L2 — Data & Knowledge', category: 'valuechain', side: 'right',
          status: 'data-collection',
          objective: 'Establish what sovereign data assets Israel holds, where Hebrew-specific corpora matter, and how to unlock specialized datasets.',
          context: 'Training data, annotation pipelines, data governance — governments increasingly treat data as strategic infrastructure. China: state-mandated data pools in health, transport, finance; cross-border data restrictions; civil-military fusion. EU: GDPR + AI Act data provisions, EU Data Act (2024) B2G/B2B sharing rules, Common European Data Spaces by sector. Singapore: Trusted Data Sharing Framework, Smart Nation Sensor Platform. UK: National Data Library (2025), Public Sector Data Challenge framework.',
          risks: ['Privacy regime fragmentation.','Crown-jewel data sits inside the security establishment.','Hebrew/Arabic remain low-resource for frontier training corpora.'],
          references: [
            ref('r-320','Data as Infrastructure','Open Data Institute',2018,'ODI Report','report'),
            ref('r-321','HeRo: A Hebrew RoBERTa Model','Shalev-Shwartz et al.',2021,'arXiv:2104.04052','paper'),
            ref('r-322','Foundation Models for Low-Resource Languages','Joshi et al.',2020,'ACL Proceedings','paper'),
            ref('r-323','Government AI Governance: Cross-Country Comparison','Khanal, Zhang & Taeihagh',2024,'AI & Society','paper'),
            ref('r-324','EU Data Act','European Parliament',2024,'Regulation (EU) 2023/2854','policy'),
            ref('r-325','National Data Library Programme','UK DSIT',2025,'UK Government','policy'),
          ]
        },
        {
          id: 't3-3', label: 'L3 — Foundation Models', category: 'valuechain', side: 'right',
          status: 'in-progress',
          objective: 'Decide whether a domestic frontier model is viable or whether the right play is open-source fine-tuning and specialization.',
          context: 'Only ~7 countries hold frontier-level model capability — Israel is one of them. USA: OpenAI, Anthropic, Google, Meta; $109B private investment in 2024; AI Action Plan establishes federal AI Centers of Excellence. China: 100+ AI models released in 2024 (Baidu, Alibaba, DeepSeek); state registration and content control; DeepSeek R1 as cost-efficient open-weight frontier. EU: Mistral as French national champion with state co-investment; Aleph Alpha (Germany) federally backed; AI Act GPAI rules. Israel: AI21 Labs (Jamba) as frontier Hebrew-capable LLM; National AI Program 2025 targets sovereign model layer.',
          risks: ['Training compute requirements scale faster than national budgets.','First-mover disadvantage if frontier moves quickly.','National-champion model risks crowding out a diverse domestic ecosystem.'],
          references: [
            ref('r-330','On the Opportunities and Risks of Foundation Models','Bommasani et al.',2021,'arXiv:2108.07258','paper'),
            ref('r-331','LLaMA: Open and Efficient Foundation Language Models','Touvron et al.',2023,'Meta AI','paper'),
            ref('r-332','The Sovereign AI Imperative','Tortoise Intelligence',2024,'Policy Brief','report'),
            ref('r-333','Jamba: A Hybrid Transformer-Mamba Language Model','AI21 Labs',2024,'arXiv:2403.19887','paper'),
            ref('r-334','DeepSeek-R1: Incentivizing Reasoning Capability','DeepSeek-AI',2025,'arXiv:2501.12948','paper'),
            ref('r-335','EU AI Act — GPAI Provisions','European Parliament',2024,'Regulation (EU) 2024/1689','policy'),
          ]
        },
        {
          id: 't3-4', label: 'L4 — Applications & Platforms', category: 'valuechain', side: 'right',
          status: 'complete',
          objective: 'Catalogue Israel\'s startup density and B2B AI strength; identify vertical AI moats most defensible against US hyperscalers.',
          context: 'Sector-specific AI deployment — governments intervene as first customers, regulators, and platform architects. USA: federal AI adoption mandate; DoD AI for intelligence, logistics, autonomous systems; AI-native procurement rules. Singapore: 9 priority domains (health, finance, transport, education); GovTech PAIR LLM office tools for civil servants. UAE: #1 globally in AI adoption 2025 (World Bank); One Million Arab Coders; G42 as national platform champion. Israel: strongest in MedTech, AgriTech, CyberTech, DefenseTech; IDF Green Lane / InnoFense as military first-customer mechanism; 33.9% AI diffusion with a civilian procurement reform gap.',
          risks: ['Acquisition exits move IP offshore.','Civilian procurement reform lags military adoption.'],
          references: [
            ref('r-340','Start-Up Nation','Dan Senor & Saul Singer',2009,'Twelve','book'),
            ref('r-341','Israel Tech Ecosystem Report','Start-Up Nation Central',2024,'SNC Annual','report'),
            ref('r-342','Vertical AI: The Next Wave','Bessemer Venture Partners',2024,'BVP Roadmap','report'),
            ref('r-343','World Bank AI Adoption Index','World Bank',2025,'WB Report','report'),
            ref('r-344','GovTech PAIR — LLM for the Public Service','GovTech Singapore',2024,'GovTech Brief','report'),
          ]
        },
        {
          id: 't3-5', label: 'L5 — Talent & Institutions', category: 'valuechain', side: 'right',
          status: 'data-collection',
          objective: 'Quantify the academic-industry bridge, brain-drain pressure, and the role of immigration policy in sustaining talent supply.',
          context: 'Every national AI strategy lists talent as the top priority. USA: H-1B visa expansion for AI specialists (AI Action Plan); NSF National AI Research Institutes ($200M+); AI Centers of Excellence for federal upskilling. Canada: Pan-Canadian AI Strategy with three national institutes (Mila, Vector, Amii); Global Skills immigration fast-track. Singapore: Digital Academy + Civil Service College AI/ML courses; 59% working-age population using AI (highest globally). EU: AI upskilling as social equity ("no one left behind"); Horizon Europe €95B for research; regulatory sandboxes in all member states (Art. 57 AI Act).',
          risks: ['Geopolitical shocks compress immigration windows.','Academic salaries lag industry by an order of magnitude.','Reservist call-ups disrupt continuity of research and engineering teams.'],
          references: [
            ref('r-350','The Global AI Talent Tracker','MacroPolo',2023,'Paulson Institute','report'),
            ref('r-351','Israel\'s Higher Education and Research System','CHE',2023,'Council for Higher Ed','report'),
            ref('r-352','The Race for AI Talent','Stanford HAI',2024,'AI Index Ch. 3','report'),
            ref('r-353','Pan-Canadian Artificial Intelligence Strategy','CIFAR',2017,'Government of Canada','policy'),
            ref('r-354','Horizon Europe Programme','European Commission',2021,'EU R&I Programme','policy'),
          ]
        },
      ]
    },
    // ────────────────────────────────────────────────────────────────
    {
      id: 't4',
      label: 'Policy & Execution',
      category: 'policy',
      side: 'right',
      status: 'in-progress',
      objective: 'Translate the diagnosis into instruments a real governing body can actually deploy.',
      context: 'Actionable implementation tools for governing bodies — the bridge from theory to instrument.',
      risks: ['Implementation realism gap.','Bureaucratic capacity constraints rarely modeled.'],
      references: [
        ref('r-40','Smart Policies for a Complex World','OECD',2017,'OECD Publishing','report'),
      ],
      children: [
        {
          id: 't4-1', label: 'Regulatory Policy Frameworks', category: 'policy', side: 'right',
          status: 'data-collection',
          objective: 'Compare EU AI Act, US executive order regime, and UK pro-innovation stance — extract a framework Israel can credibly adopt.',
          context: 'Risk-tiered vs. principles-based vs. sectoral approaches — and the trade-offs for an export-oriented economy.',
          risks: ['Regulatory divergence creates compliance overhead for startups.'],
          references: [
            ref('r-410','EU AI Act','European Parliament',2024,'Regulation (EU) 2024/1689','policy'),
            ref('r-411','Executive Order on Safe, Secure, and Trustworthy AI','U.S. White House',2023,'EO 14110','policy'),
            ref('r-412','A Pro-Innovation Approach to AI Regulation','UK DSIT',2023,'White Paper','policy'),
          ]
        },
        {
          id: 't4-2', label: 'Policy Sandboxes', category: 'policy', side: 'right',
          status: 'in-progress',
          objective: 'Design live testing environments where novel AI systems can be deployed under monitored, time-bounded exemptions.',
          context: 'Live testing environments for high-impact AI — health, mobility, finance — with measurement built in.',
          risks: ['Sandboxes captured by incumbents.','Difficulty graduating from sandbox to general regime.'],
          references: [
            ref('r-420','Regulatory Sandboxes in Artificial Intelligence','OECD',2023,'OECD AI Papers','policy'),
            ref('r-421','The FCA Regulatory Sandbox: Lessons Learned','UK FCA',2017,'FCA Report','report'),
          ]
        },
        {
          id: 't4-3', label: 'Funding Mechanisms', category: 'policy', side: 'right',
          status: 'deep-research',
          objective: 'Specify the instrument mix — grants, equity, advance market commitments, procurement — and the institutional home for each.',
          context: 'Direct grants, equity stakes, advance market commitments, and procurement-led demand pull.',
          risks: ['Fiscal headroom under defense pressure.','Crowding out of private capital.'],
          references: [
            ref('r-430','Advance Market Commitments: Insights from Theory and Experience','Kremer et al.',2022,'NBER Working Paper','paper'),
            ref('r-431','Mission Economy','Mariana Mazzucato',2021,'Allen Lane','book'),
            ref('r-432','Public Procurement as Innovation Policy','Edler & Georghiou',2007,'Research Policy','paper'),
          ]
        },
      ]
    },
  ]
};

window.BRAIN_DATA = { TREE, CATEGORIES, STATUSES };
})();
