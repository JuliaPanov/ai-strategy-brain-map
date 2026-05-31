// AI Project Brain Map — App
// Vanilla JS + D3 for rendering. State managed manually.

(function(){
const { TREE, CATEGORIES, STATUSES } = window.BRAIN_DATA;

const STATE = {
  expanded: new Set(),       // node ids that are expanded
  selectedId: null,           // currently selected leaf id
  activeStatus: null,         // status key filter
  refSearch: '',
  activeRefId: null,
  zoom: 1,
  tx: 0, ty: 0,
};

// ── Hydrate tree references ──────────────────────────────────────
function indexTree(node, parent = null, depth = 0) {
  node._parent = parent;
  node._depth = depth;
  node._children = node.children || [];
  (node._children).forEach(c => indexTree(c, node, depth + 1));
  return node;
}
indexTree(TREE);

// expand root + all themes by default
STATE.expanded.add(TREE.id);
TREE._children.forEach(c => STATE.expanded.add(c.id));

const NODE_INDEX = {};
(function collect(n) { NODE_INDEX[n.id] = n; n._children.forEach(collect); })(TREE);

// ── Layout ───────────────────────────────────────────────────────
const X_PER_DEPTH = 290;
const LEAF_GAP = 56;

function inheritSide(node) {
  (node._children || []).forEach(c => {
    if (!c.side) c.side = node.side;
    inheritSide(c);
  });
}
inheritSide(TREE);

// ── Tweak hooks ──────────────────────────────────────────────────
function getTweaks() {
  return (window.__brainmap_getTweaks?.()) || { mood: 'cosmic', layout: 'bilateral', nodeStyle: 'cards' };
}
window.__brainmap_onTweakChange = () => {
  render(false);
  setTimeout(() => fitToView(420), 30);
};

function visibleLeaves(node) {
  if (!STATE.expanded.has(node.id) || !node._children.length) return 1;
  return node._children.reduce((s, c) => s + visibleLeaves(c), 0);
}

function layoutSubtree(node) {
  if (!STATE.expanded.has(node.id) || !node._children.length) return;
  let cursor = 0;
  const heights = node._children.map(c => visibleLeaves(c) * LEAF_GAP);
  const total = heights.reduce((a,b)=>a+b, 0);
  node._children.forEach((c, i) => {
    c._y = node._y + (cursor + heights[i] / 2) - total / 2;
    const sign = c.side === 'left' ? -1 : 1;
    c._x = sign * c._depth * X_PER_DEPTH;
    cursor += heights[i];
    layoutSubtree(c);
  });
}

function doLayout() {
  const tweaks = getTweaks();
  if (tweaks.layout === 'radial') {
    layoutRadial();
  } else {
    layoutBilateral();
  }
}

function layoutBilateral() {
  TREE._x = 0;
  TREE._y = 0;
  // Split first-level children into left/right groups
  const left = TREE._children.filter(c => c.side === 'left');
  const right = TREE._children.filter(c => c.side === 'right');

  function layoutGroup(arr) {
    const heights = arr.map(c => visibleLeaves(c) * LEAF_GAP);
    const total = heights.reduce((a,b)=>a+b, 0);
    let cursor = 0;
    arr.forEach((c, i) => {
      c._y = (cursor + heights[i] / 2) - total / 2;
      const sign = c.side === 'left' ? -1 : 1;
      c._x = sign * c._depth * X_PER_DEPTH;
      cursor += heights[i];
      layoutSubtree(c);
    });
  }
  layoutGroup(left);
  layoutGroup(right);
}

function layoutRadial() {
  TREE._x = 0; TREE._y = 0; TREE._angle = 0;

  const R_THEME = 320;
  const R_SUB = 620;
  const R_SUB_SUB = 880;

  // SVG y-axis points down; sin>0 is downward. Themes by id:
  // t1 (upper-left), t2 (lower-left), t3 (upper-right), t4 (lower-right)
  const themeAngles = {
    't1': -3 * Math.PI / 4,  // upper-left
    't2':  3 * Math.PI / 4,  // lower-left
    't3': -Math.PI / 4,      // upper-right
    't4':  Math.PI / 4       // lower-right
  };

  TREE._children.forEach(t => {
    t._angle = themeAngles[t.id] != null ? themeAngles[t.id] : 0;
    t._x = Math.cos(t._angle) * R_THEME;
    t._y = Math.sin(t._angle) * R_THEME;
  });

  function fanChildren(parent, radius, maxSpread, perChild) {
    if (!STATE.expanded.has(parent.id)) return;
    const kids = parent._children;
    if (!kids.length) return;
    const spread = Math.min(maxSpread, perChild * (kids.length - 1));
    const start = parent._angle - spread / 2;
    const step = kids.length > 1 ? spread / (kids.length - 1) : 0;
    kids.forEach((c, i) => {
      c._angle = kids.length === 1 ? parent._angle : start + step * i;
      c._x = Math.cos(c._angle) * radius;
      c._y = Math.sin(c._angle) * radius;
    });
  }

  TREE._children.forEach(t => fanChildren(t, R_SUB, Math.PI / 1.8, Math.PI / 7));
  TREE._children.forEach(t => {
    if (!STATE.expanded.has(t.id)) return;
    t._children.forEach(s => fanChildren(s, R_SUB_SUB, Math.PI / 2.2, Math.PI / 11));
  });
}

function getVisibleNodes() {
  const out = [];
  (function walk(n) {
    out.push(n);
    if (STATE.expanded.has(n.id)) n._children.forEach(walk);
  })(TREE);
  return out;
}

function getVisibleLinks() {
  const out = [];
  (function walk(n) {
    if (STATE.expanded.has(n.id)) {
      n._children.forEach(c => {
        out.push({ source: n, target: c });
        walk(c);
      });
    }
  })(TREE);
  return out;
}

// ── Node sizing ──────────────────────────────────────────────────
function nodeSize(node) {
  if (node._depth === 0) return { w: 296, h: 84, r: 16 };
  if (node._depth === 1) return { w: 232, h: 56, r: 12 };
  if (node._depth === 2) return { w: 212, h: 44, r: 10 };
  return { w: 196, h: 36, r: 9 };
}

// ── SVG setup ────────────────────────────────────────────────────
const svg = d3.select('#map-svg');
const defs = svg.append('defs');

// Glow filters per category
Object.entries(CATEGORIES).forEach(([key, cat]) => {
  const f = defs.append('filter')
    .attr('id', `glow-${key}`)
    .attr('x', '-50%').attr('y', '-50%')
    .attr('width', '200%').attr('height', '200%');
  f.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
  const merge = f.append('feMerge');
  merge.append('feMergeNode').attr('in', 'blur');
  merge.append('feMergeNode').attr('in', 'SourceGraphic');
});

// Strong glow for selected
const sg = defs.append('filter')
  .attr('id', 'glow-strong')
  .attr('x', '-100%').attr('y', '-100%')
  .attr('width', '300%').attr('height', '300%');
sg.append('feGaussianBlur').attr('stdDeviation', '8').attr('result', 'blur');
const sgmerge = sg.append('feMerge');
sgmerge.append('feMergeNode').attr('in', 'blur');
sgmerge.append('feMergeNode').attr('in', 'SourceGraphic');

const gMain = svg.append('g').attr('class', 'main-g');
const gLinks = gMain.append('g').attr('class', 'links');
const gNodes = gMain.append('g').attr('class', 'nodes');

// ── Zoom & pan ───────────────────────────────────────────────────
const zoomBehavior = d3.zoom()
  .scaleExtent([0.35, 2.2])
  .on('zoom', (event) => {
    STATE.zoom = event.transform.k;
    STATE.tx = event.transform.x;
    STATE.ty = event.transform.y;
    gMain.attr('transform', event.transform);
    document.getElementById('zoom-readout').textContent =
      `ZOOM ${Math.round(event.transform.k * 100)}%`;
  });
svg.call(zoomBehavior);

function fitToView(duration = 600) {
  const wrap = document.querySelector('.canvas-wrap');
  const w = wrap.clientWidth || window.innerWidth;
  const h = wrap.clientHeight || (window.innerHeight - 64);
  const detailOpen = STATE.selectedId !== null;
  const availW = detailOpen ? Math.max(360, w - 460) : w;

  // compute bounds
  const nodes = getVisibleNodes();
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  nodes.forEach(n => {
    const s = nodeSize(n);
    minX = Math.min(minX, n._x - s.w/2);
    maxX = Math.max(maxX, n._x + s.w/2);
    minY = Math.min(minY, n._y - s.h/2);
    maxY = Math.max(maxY, n._y + s.h/2);
  });
  const bw = Math.max(1, maxX - minX);
  const bh = Math.max(1, maxY - minY);
  const pad = 80;
  const k = Math.max(0.35, Math.min(
    (availW - pad*2) / bw,
    (h - pad*2) / bh,
    1.0
  ));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const offsetX = detailOpen ? 0 : 0;
  const tx = availW / 2 - k * cx + offsetX;
  const ty = h / 2 - k * cy;

  const transform = d3.zoomIdentity.translate(tx, ty).scale(k);
  if (duration > 0) {
    svg.transition().duration(duration).call(zoomBehavior.transform, transform);
  } else {
    // Direct apply + sync internal zoom state
    gMain.attr('transform', transform);
    svg.property('__zoom', transform);
    STATE.zoom = transform.k; STATE.tx = transform.x; STATE.ty = transform.y;
    document.getElementById('zoom-readout').textContent = `ZOOM ${Math.round(transform.k * 100)}%`;
  }
}

// ── Render ───────────────────────────────────────────────────────
function linkPath(s, t) {
  const tweaks = getTweaks();
  const sSize = nodeSize(s);
  const tSize = nodeSize(t);

  if (tweaks.layout === 'radial') {
    // Straight spoke from source edge toward target edge along angle
    const dx = t._x - s._x, dy = t._y - s._y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist, uy = dy / dist;
    // Offset by approx half-node along the direction
    const srcEdge = s._depth === 0 ? 24 : Math.max(sSize.w, sSize.h) / 4;
    const tgtEdge = Math.max(tSize.w, tSize.h) / 4;
    const sx = s._x + ux * srcEdge, sy = s._y + uy * srcEdge;
    const tx = t._x - ux * tgtEdge, ty = t._y - uy * tgtEdge;
    // Gentle arc bowing toward origin
    const mx = (sx + tx) / 2, my = (sy + ty) / 2;
    const towardOriginX = -mx * 0.12, towardOriginY = -my * 0.12;
    const cx = mx + towardOriginX, cy = my + towardOriginY;
    return `M${sx},${sy} Q${cx},${cy} ${tx},${ty}`;
  }

  // Bilateral mind-map: horizontal bezier from card edge
  const sx = s._x + (t._x > s._x ? sSize.w/2 : -sSize.w/2);
  const sy = s._y;
  const tx = t._x + (t._x > s._x ? -tSize.w/2 : tSize.w/2);
  const ty = t._y;
  const mx = (sx + tx) / 2;
  return `M${sx},${sy} C${mx},${sy} ${mx},${ty} ${tx},${ty}`;
}

function categoryColor(node) {
  return CATEGORIES[node.category]?.accent || 'var(--fg-2)';
}

function shouldDim(node) {
  if (!STATE.activeStatus) return false;
  return node.status !== STATE.activeStatus;
}

function render(animate = true) {
  const tweaks = getTweaks();
  doLayout();
  const nodes = getVisibleNodes();
  const links = getVisibleLinks();

  // ── Links ──
  const linkSel = gLinks.selectAll('path.link')
    .data(links, d => `${d.source.id}->${d.target.id}`);

  linkSel.exit()
    .transition().duration(220)
    .style('opacity', 0).remove();

  const linkEnter = linkSel.enter()
    .append('path')
    .attr('class', 'link')
    .attr('d', d => linkPath(d.source, d.target))
    .attr('stroke', d => categoryColor(d.target))
    .attr('stroke-width', d => d.target._depth === 1 ? 1.6 : 1.2)
    .attr('stroke-opacity', 0.55)
    .style('opacity', 0);

  linkEnter.transition().duration(animate ? 280 : 0).style('opacity', 1);

  linkSel.merge(linkEnter)
    .classed('dimmed', d => shouldDim(d.target))
    .transition().duration(animate ? 320 : 0)
    .attr('d', d => linkPath(d.source, d.target))
    .attr('stroke', d => categoryColor(d.target));

  // Failsafe: sync path update when not animating
  if (!animate) {
    linkSel.merge(linkEnter)
      .attr('d', d => linkPath(d.source, d.target))
      .attr('stroke', d => categoryColor(d.target));
  }

  // ── Nodes ──
  const nodeSel = gNodes.selectAll('g.node')
    .data(nodes, d => d.id);

  nodeSel.exit()
    .transition().duration(220)
    .style('opacity', 0).remove();

  const nodeEnter = nodeSel.enter()
    .append('g')
    .attr('class', 'node')
    .attr('transform', d => `translate(${d._x},${d._y})`)
    .style('opacity', 1)
    .on('click', (event, d) => {
      event.stopPropagation();
      handleNodeClick(d);
    });

  // node bg rect (with stroke per category)
  nodeEnter.append('rect')
    .attr('class', 'node-bg')
    .attr('x', d => -nodeSize(d).w/2)
    .attr('y', d => -nodeSize(d).h/2)
    .attr('width', d => nodeSize(d).w)
    .attr('height', d => nodeSize(d).h)
    .attr('rx', d => nodeSize(d).r)
    .attr('ry', d => nodeSize(d).r);

  // color dot (left side of label)
  nodeEnter.append('circle')
    .attr('class', 'node-dot')
    .attr('r', d => d._depth === 0 ? 0 : 4)
    .attr('cx', d => -nodeSize(d).w/2 + 16)
    .attr('cy', d => d._depth === 0 ? 0 : 0)
    .attr('fill', d => categoryColor(d))
    .style('filter', d => `drop-shadow(0 0 4px ${categoryColor(d)})`);

  // sublabel (above main label) for root only
  nodeEnter.filter(d => d._depth === 0 && d.subtitle)
    .append('text')
    .attr('class', 'node-sublabel')
    .attr('text-anchor', 'middle')
    .attr('x', 0)
    .attr('y', -14)
    .text(d => d.subtitle);

  // main label
  nodeEnter.append('text')
    .attr('class', 'node-label')
    .attr('text-anchor', d => d._depth === 0 ? 'middle' : 'start')
    .attr('x', d => d._depth === 0 ? 0 : -nodeSize(d).w/2 + 28)
    .attr('y', d => {
      if (d._depth === 0) return 8;
      return 4;
    })
    .attr('font-size', d => d._depth === 0 ? 16 : d._depth === 1 ? 14 : d._depth === 2 ? 12.5 : 11.5)
    .attr('font-weight', d => d._depth === 0 ? 600 : d._depth === 1 ? 600 : 500)
    .text(d => d.label);

  // status dot (right side) for leaves with status (excluding themes)
  nodeEnter.filter(d => d._depth >= 2)
    .append('circle')
    .attr('class', 'node-status')
    .attr('r', 3.5)
    .attr('cx', d => nodeSize(d).w/2 - 14)
    .attr('cy', 0)
    .attr('fill', d => STATUSES[d.status]?.dot || 'transparent')
    .style('filter', d => `drop-shadow(0 0 4px ${STATUSES[d.status]?.dot || 'transparent'})`);

  // Drive presence badge — small "G▽" indicator if node has Drive refs
  const driveBadgeEnter = nodeEnter.filter(d => (window.DRIVE_REFS?.[d.id]?.length || 0) > 0)
    .append('g')
    .attr('class', 'node-drive-dot')
    .attr('transform', d => {
      const s = nodeSize(d);
      // Top-right of node card
      return `translate(${s.w/2 - 9}, ${-s.h/2 + 9})`;
    });

  driveBadgeEnter.append('circle')
    .attr('r', 8)
    .attr('fill', 'oklch(0.22 0.014 250)')
    .attr('stroke', 'oklch(0.78 0.14 230)')
    .attr('stroke-width', 1)
    .style('filter', 'drop-shadow(0 0 4px oklch(0.78 0.14 230 / 0.6))');

  driveBadgeEnter.append('text')
    .attr('y', 3.5)
    .attr('text-anchor', 'middle')
    .attr('font-family', 'var(--font-mono)')
    .attr('font-size', 8.5)
    .attr('font-weight', 700)
    .attr('fill', 'oklch(0.86 0.10 230)')
    .text(d => {
      const n = window.DRIVE_REFS?.[d.id]?.length || 0;
      return n > 9 ? '9+' : String(n);
    });

  // expand indicator
  const exGroup = nodeEnter.filter(d => d._children.length > 0 && d._depth > 0)
    .append('g')
    .attr('class', 'expand')
    .attr('transform', d => `translate(${(d.side === 'left' ? -1 : 1) * (nodeSize(d).w/2)}, 0)`)
    .on('click', (event, d) => {
      event.stopPropagation();
      toggleExpand(d);
    });

  exGroup.append('circle')
    .attr('class', 'expand-ring')
    .attr('r', 9)
    .style('--node-color', d => categoryColor(d));

  exGroup.append('text')
    .attr('class', 'expand-icon')
    .attr('y', 4)
    .style('--node-color', d => categoryColor(d))
    .text(d => STATE.expanded.has(d.id) ? '−' : '+');

  // merged: update visuals
  const allNodes = nodeSel.merge(nodeEnter);

  allNodes
    .classed('dimmed', d => shouldDim(d))
    .classed('selected', d => d.id === STATE.selectedId);

  allNodes.transition().duration(animate ? 320 : 0)
    .attr('transform', d => `translate(${d._x},${d._y})`)
    .style('opacity', 1);

  // Failsafe: synchronously set transform + opacity (d3 transitions can be flaky)
  allNodes.style('opacity', 1);
  if (!animate) {
    allNodes.attr('transform', d => `translate(${d._x},${d._y})`);
  }

  allNodes.select('rect.node-bg')
    .attr('fill', d => {
      if (tweaks.nodeStyle !== 'cards') return 'transparent';
      if (d._depth === 0) return 'oklch(0.22 0.018 250)';
      return 'oklch(0.21 0.014 250)';
    })
    .attr('stroke', d => tweaks.nodeStyle === 'orbs' ? 'none' : categoryColor(d))
    .attr('stroke-width', d => {
      if (tweaks.nodeStyle === 'orbs') return 0;
      if (tweaks.nodeStyle === 'pills') return d.id === STATE.selectedId ? 1.5 : 1;
      if (d.id === STATE.selectedId) return 2;
      if (d._depth === 0) return 1.6;
      return 1.2;
    })
    .attr('stroke-opacity', d => d.id === STATE.selectedId ? 1 : (tweaks.nodeStyle === 'pills' ? 0.7 : 0.85))
    .style('filter', d => {
      if (tweaks.mood !== 'cosmic' || tweaks.nodeStyle === 'pills' || tweaks.nodeStyle === 'orbs') return 'none';
      if (d.id === STATE.selectedId) return 'url(#glow-strong)';
      return `url(#glow-${d.category})`;
    });

  // Adjust orb dot size based on node style
  allNodes.select('circle.node-dot')
    .attr('r', d => {
      if (tweaks.nodeStyle !== 'orbs') return d._depth === 0 ? 0 : 4;
      // orbs: larger circle in place of the card
      return d._depth === 0 ? 18 : d._depth === 1 ? 12 : d._depth === 2 ? 9 : 7;
    })
    .style('filter', d => {
      if (tweaks.nodeStyle !== 'orbs') return `drop-shadow(0 0 4px ${categoryColor(d)})`;
      return tweaks.mood === 'cosmic'
        ? `drop-shadow(0 0 10px ${categoryColor(d)}) drop-shadow(0 0 4px ${categoryColor(d)})`
        : 'none';
    });

  // Re-anchor labels for orb style (text starts after the orb instead of inside a card)
  allNodes.select('text.node-label')
    .attr('text-anchor', d => (d._depth === 0 && tweaks.nodeStyle !== 'orbs') ? 'middle' : 'start')
    .attr('x', d => {
      if (tweaks.nodeStyle === 'orbs') {
        if (d._depth === 0) return 26;
        const r = d._depth === 1 ? 12 : d._depth === 2 ? 9 : 7;
        return -nodeSize(d).w/2 + 16 + r + 6;
      }
      return d._depth === 0 ? 0 : -nodeSize(d).w/2 + 28;
    });

  // Dim status + drive badge for orbs (already minimal aesthetic)
  allNodes.select('circle.node-status').style('opacity', tweaks.nodeStyle === 'orbs' ? 0 : 1);
  allNodes.select('g.node-drive-dot').style('opacity', tweaks.nodeStyle === 'orbs' ? 0.6 : 1);

  // update expand icon text on existing
  allNodes.select('g.expand text.expand-icon')
    .text(d => STATE.expanded.has(d.id) ? '−' : '+');

  // pulsing on root if no selection
  d3.selectAll('g.node').filter(d => d._depth === 0)
    .select('rect.node-bg')
    .style('animation', STATE.selectedId === null ? 'rootPulse 3s ease-in-out infinite' : 'none');
}

// inject keyframe for root pulse
{
  const s = document.createElement('style');
  s.textContent = `
    @keyframes rootPulse {
      0%, 100% { stroke-opacity: 0.85; }
      50% { stroke-opacity: 1; filter: url(#glow-strong); }
    }
  `;
  document.head.appendChild(s);
}

// ── Interactions ─────────────────────────────────────────────────
function toggleExpand(node) {
  const wasExpanded = STATE.expanded.has(node.id);
  if (wasExpanded) {
    // collapse subtree
    (function collapseAll(n) {
      STATE.expanded.delete(n.id);
      n._children.forEach(collapseAll);
    })(node);
  } else {
    STATE.expanded.add(node.id);
  }
  render();
  // After expand, refit so new children are visible
  if (!wasExpanded && node._children.length > 2) {
    setTimeout(() => fitToView(560), 50);
  }
}

function handleNodeClick(node) {
  // Root: pulse fit. Themes (depth 1): expand/collapse. Leaves: open detail.
  if (node._depth === 0) {
    openDetail(node);
    return;
  }
  if (node._children.length > 0 && node._depth === 1) {
    // theme: toggle or open detail depending on expand state
    // primary action: open detail; expand toggle is via the +/- ring
    openDetail(node);
    return;
  }
  // leaf
  openDetail(node);
}

// ── Detail panel ─────────────────────────────────────────────────
function openDetail(node) {
  STATE.selectedId = node.id;
  STATE.activeRefId = null;
  STATE.refSearch = '';
  renderDetail(node);
  const panel = document.getElementById('detail-panel');
  // Force reflow before adding .open so the transition actually plays
  panel.offsetHeight;
  panel.classList.add('open');
  // Belt-and-braces: ensure any stuck animation completes
  requestAnimationFrame(() => {
    panel.getAnimations && panel.getAnimations().forEach(a => {
      if (a.playState === 'running' && a.currentTime === 0) a.finish();
    });
  });
  document.getElementById('empty-hint').style.display = 'none';
  render(true);
  setTimeout(() => panToNode(node, 520), 30);
}

function panToNode(node, duration = 520) {
  const wrap = document.querySelector('.canvas-wrap');
  const w = wrap.clientWidth || window.innerWidth;
  const h = wrap.clientHeight || (window.innerHeight - 64);
  const availW = STATE.selectedId ? Math.max(360, w - 460) : w;
  const k = STATE.zoom || 1;
  const tx = availW / 2 - k * node._x;
  const ty = h / 2 - k * node._y;
  const transform = d3.zoomIdentity.translate(tx, ty).scale(k);
  svg.transition().duration(duration).call(zoomBehavior.transform, transform);
}

function closeDetail() {
  STATE.selectedId = null;
  document.getElementById('detail-panel').classList.remove('open');
  document.getElementById('empty-hint').style.display = '';
  render(true);
}

function buildCrumb(node) {
  const path = [];
  let cur = node;
  while (cur) { path.unshift(cur); cur = cur._parent; }
  return path.map((n,i) => {
    if (i === path.length - 1) {
      return `<span class="current">${n.label}</span>`;
    }
    return `<span class="crumb-item">${n.label}</span><span class="sep">/</span>`;
  }).join('');
}

const REF_TYPE_LABEL = {
  paper: 'PPR', book: 'BK', report: 'RPT', policy: 'POL'
};

const DRIVE_MIME_META = {
  pdf:           { label: 'PDF',    tint: 'oklch(0.72 0.18 30)'  },
  document:      { label: 'DOC',    tint: 'oklch(0.78 0.14 230)' },
  spreadsheet:   { label: 'SHEET',  tint: 'oklch(0.78 0.14 150)' },
  presentation:  { label: 'SLIDES', tint: 'oklch(0.80 0.13 60)'  },
  html:          { label: 'WEB',    tint: 'oklch(0.78 0.13 280)' },
};
function driveMime(m) { return DRIVE_MIME_META[m] || { label: 'FILE', tint: 'oklch(0.68 0.02 250)' }; }

function fmtDriveDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function renderDetail(node) {
  const panel = document.getElementById('detail-panel');
  const cat = CATEGORIES[node.category];
  const status = STATUSES[node.status];

  panel.style.setProperty('--detail-color', cat.accent);
  panel.style.setProperty('--detail-hue', cat.hue);
  panel.style.setProperty('--status-color', status?.dot || 'var(--fg-2)');

  const refs = node.references || [];
  const driveRefs = (window.DRIVE_REFS && window.DRIVE_REFS[node.id]) || [];
  const filteredRefs = refs.filter(r => {
    if (!STATE.refSearch) return true;
    const q = STATE.refSearch.toLowerCase();
    return r.title.toLowerCase().includes(q)
      || r.authors.toLowerCase().includes(q)
      || (r.venue || '').toLowerCase().includes(q);
  });

  const crumbPath = [];
  let cur = node._parent;
  while (cur) { crumbPath.unshift(cur); cur = cur._parent; }

  panel.innerHTML = `
    <button class="detail-close" aria-label="Close" onclick="window.__closeDetail()">×</button>
    <div class="detail-head">
      <div class="detail-crumb">
        <span class="cat-pip"></span>
        ${crumbPath.map(c => `<span>${c.label.length > 22 ? c.label.slice(0,22)+'…' : c.label}</span><span class="sep">›</span>`).join('')}
        <span style="color: var(--fg-1);">${cat.label}</span>
      </div>
      <div class="detail-title">${node.label}</div>
      ${node.subtitle ? `<div style="font-family: var(--font-mono); font-size: 11px; color: var(--fg-2); letter-spacing: 0.04em;">${node.subtitle}</div>` : ''}
      ${status ? `<div class="detail-status-row">
        <span class="detail-status"><span class="dot"></span>${status.label}</span>
        <span style="font-family: var(--font-mono); font-size: 10px; color: var(--fg-3); letter-spacing: 0.1em; text-transform: uppercase;">Node ${node.id.toUpperCase()}</span>
      </div>` : ''}
    </div>
    <div class="detail-body">
      ${node.objective ? `
        <div>
          <div class="section-label">Objective</div>
          <div class="detail-objective">${node.objective}</div>
        </div>
      ` : ''}

      ${node.context ? `
        <div>
          <div class="section-label">Context</div>
          <div class="detail-context">${node.context}</div>
        </div>
      ` : ''}

      ${node.risks?.length ? `
        <div>
          <div class="section-label">Risks &amp; Tensions</div>
          <ul class="risk-list">
            ${node.risks.map(r => `<li>${r}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${refs.length ? `
      <div>
        <div class="section-label">Database &amp; References</div>
        <div class="ref-toolbar">
          <div class="ref-search">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="ref-search-input" placeholder="Filter ${refs.length} sources…" value="${STATE.refSearch.replace(/"/g,'&quot;')}"/>
          </div>
          <span class="ref-count">${filteredRefs.length}/${refs.length}</span>
        </div>
        ${filteredRefs.length ? `
          <div class="ref-list">
            ${filteredRefs.map(r => `
              <div class="ref-row ${STATE.activeRefId === r.id ? 'active' : ''}" data-ref-id="${r.id}">
                <div class="ref-icon">${REF_TYPE_LABEL[r.type] || 'DOC'}</div>
                <div class="ref-info">
                  <div class="ref-title">${r.title}</div>
                  <div class="ref-meta">
                    <span>${r.authors}</span>
                    <span class="sep">·</span>
                    <span class="venue">${r.venue || ''}</span>
                  </div>
                </div>
                <div class="ref-year">${r.year}</div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div style="padding: 18px; text-align: center; color: var(--fg-3); font-size: 12.5px; border: 1px dashed var(--line); border-radius: 10px;">
            No references match "${STATE.refSearch}"
          </div>
        `}
      </div>
      ` : ''}

      ${driveRefs.length ? `
        <div>
          <div class="section-label drive-section-label">
            <span class="drive-mark" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M7.5 3 L1.5 13.5 L5.5 20.5 L11.5 10" stroke="oklch(0.78 0.14 230)" stroke-width="1.6" stroke-linejoin="round"/>
                <path d="M16.5 3 L22.5 13.5 L18.5 20.5 L8 20.5 L5.5 16" stroke="oklch(0.82 0.13 145)" stroke-width="1.6" stroke-linejoin="round"/>
                <path d="M11.5 10 L8 20.5" stroke="oklch(0.84 0.13 60)" stroke-width="1.6" stroke-linejoin="round"/>
              </svg>
            </span>
            From your Drive
            <span class="drive-count-pill">${driveRefs.length}</span>
          </div>
          <div class="drive-list">
            ${driveRefs.map(r => {
              const mm = driveMime(r.mime);
              return `
                <a class="drive-row" href="${r.url}" target="_blank" rel="noopener noreferrer" data-drive-id="${r.id}">
                  <div class="drive-icon" style="--mime-tint: ${mm.tint}">${mm.label}</div>
                  <div class="drive-info">
                    <div class="drive-title" dir="auto">${r.title}</div>
                    <div class="drive-meta">
                      <span class="drive-source">Google Drive</span>
                      <span class="sep">·</span>
                      <span>${fmtDriveDate(r.modified)}</span>
                    </div>
                  </div>
                  <div class="drive-open" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>
                  </div>
                </a>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;

  // ref click handlers
  panel.querySelectorAll('.ref-row').forEach(el => {
    el.addEventListener('click', () => {
      STATE.activeRefId = el.dataset.refId;
      renderDetail(node);
    });
  });
  const input = panel.querySelector('#ref-search-input');
  if (input) {
    input.addEventListener('input', (e) => {
      STATE.refSearch = e.target.value;
      const cursorPos = input.selectionStart;
      renderDetail(node);
      const next = panel.querySelector('#ref-search-input');
      if (next) { next.focus(); next.setSelectionRange(cursorPos, cursorPos); }
    });
  }
}

window.__closeDetail = closeDetail;

// ── Top bar ──────────────────────────────────────────────────────
function renderTopbar() {
  // count nodes per status
  const counts = {};
  Object.keys(STATUSES).forEach(s => counts[s] = 0);
  (function walk(n) {
    if (n.status && counts[n.status] !== undefined) counts[n.status]++;
    n._children.forEach(walk);
  })(TREE);

  const filterBar = document.getElementById('filter-bar');
  filterBar.innerHTML = `
    <span class="topbar-label">Filter by status</span>
    ${Object.entries(STATUSES).map(([key, s]) => `
      <button class="status-pill ${STATE.activeStatus === key ? 'active' : ''}"
        data-status="${key}"
        style="--pill-color: ${s.dot}; --pill-glow: ${s.dot.replace(')',' / 0.35)')}">
        <span class="dot"></span>
        <span>${s.label}</span>
        <span class="count">${counts[key]}</span>
      </button>
    `).join('')}
    ${STATE.activeStatus ? `<button class="ghost-btn" id="clear-filter" style="padding: 6px 10px;"><span style="font-family: var(--font-mono); font-size: 10px;">CLEAR</span></button>` : ''}
  `;
  filterBar.querySelectorAll('.status-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.status;
      STATE.activeStatus = STATE.activeStatus === k ? null : k;
      renderTopbar();
      render(false);
    });
  });
  const clear = filterBar.querySelector('#clear-filter');
  if (clear) clear.addEventListener('click', () => {
    STATE.activeStatus = null;
    renderTopbar();
    render(false);
  });
}

// ── Zoom controls ─────────────────────────────────────────────────
document.getElementById('zoom-in').addEventListener('click', () => {
  svg.transition().duration(180).call(zoomBehavior.scaleBy, 1.25);
});
document.getElementById('zoom-out').addEventListener('click', () => {
  svg.transition().duration(180).call(zoomBehavior.scaleBy, 0.8);
});
document.getElementById('zoom-fit').addEventListener('click', () => fitToView());

document.getElementById('btn-expand-all').addEventListener('click', () => {
  (function expandAll(n) {
    STATE.expanded.add(n.id);
    n._children.forEach(expandAll);
  })(TREE);
  render();
  setTimeout(() => fitToView(500), 50);
});
document.getElementById('btn-collapse-all').addEventListener('click', () => {
  STATE.expanded = new Set([TREE.id]);
  render();
  setTimeout(() => fitToView(500), 50);
});

// Esc closes panel
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDetail();
  if (e.key === 'f' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    fitToView();
  }
});

// ── Drive sync indicator + modal ─────────────────────────────────
function setupSyncUI() {
  const sync = window.DRIVE_SYNC || {};
  const lastSynced = sync.lastSyncedAt ? new Date(sync.lastSyncedAt) : null;
  const intervalMs = (sync.intervalDays || 3) * 24 * 60 * 60 * 1000;
  const now = new Date();
  const ageMs = lastSynced ? (now - lastSynced) : Infinity;
  const overdue = ageMs > intervalMs;

  // Compute next scheduled run from the anchor + interval (recurrence)
  let nextSync = null;
  if (sync.scheduleAnchor) {
    const anchor = new Date(sync.scheduleAnchor);
    let candidate = new Date(anchor);
    while (candidate <= now) {
      candidate = new Date(candidate.getTime() + intervalMs);
    }
    nextSync = candidate;
  } else if (lastSynced) {
    nextSync = new Date(lastSynced.getTime() + intervalMs);
  }

  function fmtRelative(ms) {
    const sign = ms < 0 ? -1 : 1;
    const abs = Math.abs(ms);
    const hours = Math.round(abs / (60 * 60 * 1000));
    const days = Math.round(abs / (24 * 60 * 60 * 1000));
    if (abs < 60 * 60 * 1000) return 'just now';
    if (hours < 24) return `${hours}h${sign < 0 ? ' ago' : ''}`;
    return `${days}d${sign < 0 ? ' ago' : ''}`;
  }
  function fmtAbs(d) {
    if (!d) return '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
      ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  // Top-bar pill
  const dot = document.getElementById('sync-dot');
  const label = document.getElementById('sync-label');
  const age = document.getElementById('sync-age');
  const pill = document.getElementById('btn-sync-status');
  if (overdue) {
    pill.classList.add('sync-overdue');
    label.textContent = 'Sync overdue';
    age.textContent = fmtRelative(-ageMs);
  } else {
    pill.classList.remove('sync-overdue');
    label.textContent = 'Drive synced';
    age.textContent = fmtRelative(-ageMs);
  }

  // Modal stats
  document.getElementById('sync-stat-last').textContent = fmtRelative(-ageMs);
  document.getElementById('sync-stat-last-meta').textContent = fmtAbs(lastSynced);
  document.getElementById('sync-stat-next').textContent = nextSync ? fmtRelative(nextSync - now) : '—';
  document.getElementById('sync-stat-next-meta').textContent = fmtAbs(nextSync);
  document.getElementById('sync-stat-files').textContent = sync.totalFiles || 0;
  document.getElementById('sync-stat-nodes').textContent = sync.totalNodes || 0;
  if (sync.folderUrl) document.getElementById('sync-folder-link').href = sync.folderUrl;

  // Open/close modal
  const modal = document.getElementById('sync-modal');
  function openModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  pill.addEventListener('click', openModal);
  modal.querySelectorAll('[data-sync-close]').forEach(el => el.addEventListener('click', closeModal));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // Copy prompt
  const copyBtn = document.getElementById('sync-copy-btn');
  const copyLabel = document.getElementById('sync-copy-label');
  const promptText = document.getElementById('sync-prompt-code').textContent;
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      copyLabel.textContent = 'Copied ✓';
      setTimeout(() => { copyLabel.textContent = 'Copy'; }, 1800);
    } catch(e) {
      copyLabel.textContent = 'Select & copy';
    }
  });
}

// ── Init ─────────────────────────────────────────────────────────
function init() {
  renderTopbar();
  setupSyncUI();
  render(false);
  // first fit — defer to ensure layout is settled
  setTimeout(() => fitToView(0), 0);
  setTimeout(() => fitToView(0), 80);
}

window.addEventListener('resize', () => fitToView(200));

// Wait for the reference database (references.json) to load before first render
// so Drive badges + the detail panel have data on the very first paint.
if (window.__refsReady && typeof window.__refsReady.then === 'function') {
  window.__refsReady.then(init);
} else {
  init();
}
})();
