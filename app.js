// Shoot House MVP - local-first PWA
const STORAGE_KEY = 'shootHouseData';

let data = {
  firearms: [],
  suppressors: [],
  accessories: [],
  ammo: [],
  rangeLogs: []
};

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { data = JSON.parse(saved); } catch (e) {}
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function uuid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function showView(view) {
  document.querySelectorAll('.menu-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  const menu = document.getElementById('menu');
  if (menu) menu.classList.add('hidden');

  const app = document.getElementById('app');
  if (view === 'dashboard') renderDashboard(app);
  else if (view === 'armory') renderArmory(app);
  else if (view === 'ammo') renderAmmo(app);
  else if (view === 'range') renderRange(app);
  else if (view === 'ranges') renderRanges(app);
  else if (view === 'training') renderTraining(app);
  else if (view === 'accessories') renderAccessories(app);
  else if (view === 'more') renderMore(app);
}

function renderDashboard(container) {
  const totalAmmo = data.ammo.reduce((sum, a) => sum + (parseInt(a.quantity) || 0), 0);
  const totalRounds = data.rangeLogs.reduce((sum, log) => sum + (parseInt(log.rounds) || 0), 0);
  const lowAmmo = data.ammo.filter(a => a.lowThreshold > 0 && a.quantity <= a.lowThreshold);
  const now = new Date();
  const thisMonth = data.rangeLogs.filter(log => {
    const d = new Date(log.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthRounds = thisMonth.reduce((sum, log) => sum + (parseInt(log.rounds) || 0), 0);

  const byCaliber = {};
  data.ammo.forEach(a => {
    const cal = a.caliber || 'Other';
    byCaliber[cal] = (byCaliber[cal] || 0) + (parseInt(a.quantity) || 0);
  });
  const caliberRows = Object.entries(byCaliber).map(([cal, qty]) => `<div class="caliber-row"><span>${cal}</span><strong>${qty}</strong></div>`).join('');

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-value">${data.firearms.length}</div><div class="stat-label">Firearms</div></div>
      <div class="stat-card"><div class="stat-value">${totalAmmo}</div><div class="stat-label">Total Rounds</div></div>
      <div class="stat-card"><div class="stat-value">${data.rangeLogs.length}</div><div class="stat-label">Range Visits</div></div>
      <div class="stat-card"><div class="stat-value">${data.ammo.length}</div><div class="stat-label">Ammo Lots</div></div>
    </div>
    ${caliberRows ? `<div class="card"><h3>Ammo by Caliber</h3>${caliberRows}</div>` : ''}
    ${lowAmmo.length ? `
    <div class="card low-ammo-card">
      <h3>Low Ammo</h3>
      ${lowAmmo.map(a => `<div class="low-item">${a.brand} ${a.caliber} — ${a.quantity} left</div>`).join('')}
    </div>` : ''}
    <div class="card">
      <h3>This Month</h3>
      <div class="month-stats">
        <div><span class="stat-value">${monthRounds}</span><span class="stat-label">Rounds</span></div>
        <div><span class="stat-value">${thisMonth.length}</span><span class="stat-label">Visits</span></div>
      </div>
    </div>
    <div class="card">
      <h3>Recent Activity</h3>
      ${data.rangeLogs.slice(-3).reverse().map(log => `
        <div class="activity-item">${log.date} — ${log.location || 'Range'} <small>(${log.rounds || 0} rounds)</small></div>
      `).join('') || '<p class="placeholder">No range visits yet.</p>'}
    </div>
  `;
}

function renderArmory(container) {
  container.innerHTML = `
    <div class="card">
      <h3>Add Firearm</h3>
      <form id="firearm-form">
        <select name="make" required>
          <option value="">Make</option>
          <option>Glock</option>
          <option>Sig Sauer</option>
          <option>Smith & Wesson</option>
          <option>Ruger</option>
          <option>Springfield Armory</option>
          <option>CZ</option>
          <option>Beretta</option>
          <option>Walther</option>
          <option>Heckler & Koch</option>
          <option>FN</option>
          <option>Colt</option>
          <option>Kimber</option>
          <option>Mossberg</option>
          <option>Remington</option>
          <option>Savage</option>
          <option>Daniel Defense</option>
          <option>Aero Precision</option>
          <option>BCM</option>
          <option>Other</option>
        </select>
        <input name="makeOther" placeholder="Other make" style="display:none;">
        <input name="model" placeholder="Model" required>
        <input name="caliber" placeholder="Caliber" required>
        <select name="barrel">
          <option value="">Barrel length (optional)</option>
          <option>3.5"</option>
          <option>3.9"</option>
          <option>4"</option>
          <option>4.25"</option>
          <option>4.5"</option>
          <option>5"</option>
          <option>5.5"</option>
          <option>6"</option>
          <option>10.5"</option>
          <option>11.5"</option>
          <option>14.5"</option>
          <option>16"</option>
          <option>18"</option>
          <option>20"</option>
          <option>22"</option>
          <option>24"</option>
          <option>26"</option>
          <option>Other</option>
        </select>
        <input name="barrelOther" placeholder="Other barrel length" style="display:none;">
        <input name="serial" placeholder="Serial (stored locally only)" type="password">
        <input name="purchaseDate" type="date">
        <textarea name="notes" placeholder="Notes" rows="2"></textarea>
        <input name="photo" type="file" accept="image/*">
        <button type="submit" class="primary">Add Firearm</button>
      </form>
    </div>
    <div class="card" style="padding:12px;">
      <input id="armory-search" placeholder="Search firearms..." style="width:100%; margin:0 0 8px 0;">
      <select id="armory-filter" style="width:100%; margin:0;">
        <option value="">All calibers</option>
      </select>
    </div>
    <div id="firearm-list"></div>
    <hr style="border:0; border-top:1px solid #333; margin:20px 0;">
    <div class="card">
      <h3>Add Suppressor</h3>
      <form id="suppressor-form">
        <input name="make" placeholder="Make" required>
        <input name="model" placeholder="Model" required>
        <input name="caliber" placeholder="Caliber / Host" required>
        <input name="serial" placeholder="Serial (stored locally only)" type="password">
        <input name="purchaseDate" type="date">
        <textarea name="notes" placeholder="Notes" rows="2"></textarea>
        <button type="submit" class="primary">Add Suppressor</button>
      </form>
    </div>
    <div class="card" style="padding:12px;">
      <input id="suppressor-search" placeholder="Search suppressors..." style="width:100%; margin:0;">
    </div>
    <div id="suppressor-list"></div>
  `;

  document.getElementById('firearm-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    let make = fd.get('make');
    if (make === 'Other') make = fd.get('makeOther') || 'Other';
    let barrel = fd.get('barrel');
    if (barrel === 'Other') barrel = fd.get('barrelOther') || '';

    const firearm = {
      id: uuid(),
      make: make,
      model: fd.get('model'),
      caliber: fd.get('caliber'),
      barrel: barrel,
      serial: fd.get('serial'),
      purchaseDate: fd.get('purchaseDate'),
      notes: fd.get('notes'),
      photo: null
    };

    const file = fd.get('photo');
    if (file && file.size) {
      firearm.photo = await resizeImage(file);
    }

    data.firearms.push(firearm);
    saveData();
    e.target.reset();
    renderFirearmList();
    updateArmoryFilter();
  };

  document.getElementById('armory-search').oninput = () => renderFirearmList();
  document.getElementById('armory-filter').onchange = () => renderFirearmList();
  updateArmoryFilter();
  renderFirearmList();

  // Show/hide Other fields
  document.querySelector('#firearm-form [name="make"]').onchange = (e) => {
    document.querySelector('#firearm-form [name="makeOther"]').style.display = e.target.value === 'Other' ? 'block' : 'none';
  };
  document.querySelector('#firearm-form [name="barrel"]').onchange = (e) => {
    document.querySelector('#firearm-form [name="barrelOther"]').style.display = e.target.value === 'Other' ? 'block' : 'none';
  };

  document.getElementById('suppressor-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    data.suppressors.push({
      id: uuid(),
      make: fd.get('make'),
      model: fd.get('model'),
      caliber: fd.get('caliber'),
      serial: fd.get('serial'),
      purchaseDate: fd.get('purchaseDate'),
      notes: fd.get('notes')
    });
    saveData();
    e.target.reset();
    renderSuppressorList();
  };
  document.getElementById('suppressor-search').oninput = () => renderSuppressorList();
  renderSuppressorList();
}

function updateArmoryFilter() {
  const sel = document.getElementById('armory-filter');
  if (!sel) return;
  const current = sel.value;
  const calibers = [...new Set(data.firearms.map(f => f.caliber).filter(Boolean))].sort();
  sel.innerHTML = '<option value="">All calibers</option>' + calibers.map(c => `<option value="${c}">${c}</option>`).join('');
  if (calibers.includes(current)) sel.value = current;
}

function renderFirearmList() {
  const list = document.getElementById('firearm-list');
  if (!list) return;
  const q = (document.getElementById('armory-search')?.value || '').toLowerCase();
  const cal = document.getElementById('armory-filter')?.value || '';
  const filtered = data.firearms.filter(f => {
    const matchQ = !q || `${f.make} ${f.model} ${f.caliber} ${f.notes || ''}`.toLowerCase().includes(q);
    const matchCal = !cal || f.caliber === cal;
    return matchQ && matchCal;
  });
  list.innerHTML = filtered.map(f => `
    <div class="card firearm-card">
      <div class="firearm-top">
        ${f.photo ? `<img src="${f.photo}" alt="" class="firearm-photo">` : '<div class="firearm-photo placeholder-photo"></div>'}
        <div class="firearm-info">
          <strong>${f.make} ${f.model}</strong>
          <small>${f.caliber}${f.barrel ? ' • ' + f.barrel : ''}</small>
        </div>
      </div>
      <div class="firearm-actions">
        <button onclick="editFirearm('${f.id}')" class="primary small">Edit</button>
        <button onclick="deleteFirearm('${f.id}')" class="danger">Delete</button>
      </div>
    </div>
  `).join('') || `<div class="placeholder"><img src="empty-armory.jpg" alt=""><p>${q || cal ? 'No matches.' : 'No firearms yet.<br>Add your first one above.'}</p></div>`;
}

function editFirearm(id) {
  const f = data.firearms.find(x => x.id === id);
  if (!f) return;
  const make = prompt('Make', f.make);
  if (make === null) return;
  const model = prompt('Model', f.model);
  if (model === null) return;
  const caliber = prompt('Caliber', f.caliber);
  if (caliber === null) return;
  const notes = prompt('Notes', f.notes || '');
  f.make = make.trim() || f.make;
  f.model = model.trim() || f.model;
  f.caliber = caliber.trim() || f.caliber;
  f.notes = notes;
  saveData();
  renderFirearmList();
  updateArmoryFilter();
}

function deleteFirearm(id) {
  if (confirm('Delete this firearm?')) {
    data.firearms = data.firearms.filter(f => f.id !== id);
    saveData();
    renderFirearmList();
  }
}

function renderSuppressorList() {
  const list = document.getElementById('suppressor-list');
  if (!list) return;
  const q = (document.getElementById('suppressor-search')?.value || '').toLowerCase();
  const filtered = data.suppressors.filter(s => 
    !q || `${s.make} ${s.model} ${s.caliber}`.toLowerCase().includes(q)
  );
  list.innerHTML = filtered.map(s => `
    <div class="card list-item">
      <div>
        <strong>${s.make} ${s.model}</strong><br>
        <small>${s.caliber} ${s.serial ? '• Serial hidden' : ''}</small>
      </div>
      <div class="actions">
        <button onclick="editSuppressor('${s.id}')" class="primary" style="margin-right:6px;">Edit</button>
        <button onclick="deleteSuppressor('${s.id}')" class="danger">Delete</button>
      </div>
    </div>
  `).join('') || `<div class="placeholder"><p>${q ? 'No matches.' : 'No suppressors yet.<br>Add one above.'}</p></div>`;
}

function editSuppressor(id) {
  const s = data.suppressors.find(x => x.id === id);
  if (!s) return;
  const make = prompt('Make', s.make);
  if (make === null) return;
  const model = prompt('Model', s.model);
  if (model === null) return;
  const caliber = prompt('Caliber / Host', s.caliber);
  if (caliber === null) return;
  const notes = prompt('Notes', s.notes || '');
  s.make = make.trim() || s.make;
  s.model = model.trim() || s.model;
  s.caliber = caliber.trim() || s.caliber;
  s.notes = notes;
  saveData();
  renderSuppressorList();
}

function deleteSuppressor(id) {
  if (confirm('Delete this suppressor?')) {
    data.suppressors = data.suppressors.filter(s => s.id !== id);
    saveData();
    renderSuppressorList();
  }
}

function renderAmmo(container) {
  container.innerHTML = `
    <div class="card">
      <h3>Add Ammo Lot</h3>
      <form id="ammo-form">
        <input name="brand" placeholder="Brand" required>
        <input name="caliber" placeholder="Caliber" required>
        <input name="quantity" type="number" placeholder="Quantity" required min="1">
        <input name="lowThreshold" type="number" placeholder="Low stock warning at (optional)" min="0">
        <input name="grain" type="number" placeholder="Grain (optional)">
        <input name="velocity" type="number" placeholder="Muzzle velocity fps (optional)">
        <input name="bc" type="number" step="0.001" placeholder="Ballistic coefficient (optional)">
        <input name="cost" type="number" step="0.01" placeholder="Cost">
        <input name="purchaseDate" type="date">
        <button type="submit" class="primary">Add Ammo</button>
      </form>
    </div>
    <div style="display:flex; gap:8px; margin-bottom:12px;">
      <button onclick="quickAddAmmo()" class="primary" style="flex:1;">+ Quick Add</button>
    </div>
    <div class="card" style="padding:12px;">
      <input id="ammo-search" placeholder="Search ammo..." style="width:100%; margin:0 0 8px 0;">
      <select id="ammo-filter" style="width:100%; margin:0;">
        <option value="">All calibers</option>
      </select>
    </div>
    <div id="ammo-list"></div>
  `;

  document.getElementById('ammo-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    data.ammo.push({
      id: uuid(),
      brand: fd.get('brand'),
      caliber: fd.get('caliber'),
      quantity: parseInt(fd.get('quantity')),
      lowThreshold: parseInt(fd.get('lowThreshold')) || 0,
      grain: fd.get('grain'),
      velocity: parseInt(fd.get('velocity')) || 0,
      bc: parseFloat(fd.get('bc')) || 0,
      cost: fd.get('cost'),
      purchaseDate: fd.get('purchaseDate')
    });
    saveData();
    e.target.reset();
    renderAmmoList();
    updateAmmoFilter();
  };

  document.getElementById('ammo-search').oninput = () => renderAmmoList();
  document.getElementById('ammo-filter').onchange = () => renderAmmoList();
  updateAmmoFilter();
  renderAmmoList();
}

function quickAddAmmo() {
  const brand = prompt('Brand?');
  if (!brand) return;
  const caliber = prompt('Caliber?');
  if (!caliber) return;
  const quantity = prompt('Quantity?', '50');
  if (!quantity) return;
  data.ammo.push({
    id: uuid(),
    brand,
    caliber,
    quantity: parseInt(quantity) || 0,
    grain: '',
    cost: '',
    purchaseDate: new Date().toISOString().slice(0,10)
  });
  saveData();
  renderAmmoList();
}

function updateAmmoFilter() {
  const sel = document.getElementById('ammo-filter');
  if (!sel) return;
  const current = sel.value;
  const calibers = [...new Set(data.ammo.map(a => a.caliber).filter(Boolean))].sort();
  sel.innerHTML = '<option value="">All calibers</option>' + calibers.map(c => `<option value="${c}">${c}</option>`).join('');
  if (calibers.includes(current)) sel.value = current;
}

function renderAmmoList() {
  const list = document.getElementById('ammo-list');
  if (!list) return;
  const q = (document.getElementById('ammo-search')?.value || '').toLowerCase();
  const cal = document.getElementById('ammo-filter')?.value || '';
  const filtered = data.ammo.filter(a => {
    const matchQ = !q || `${a.brand} ${a.caliber} ${a.grain || ''}`.toLowerCase().includes(q);
    const matchCal = !cal || a.caliber === cal;
    return matchQ && matchCal;
  });
  list.innerHTML = filtered.map(a => `
    <div class="card list-item">
      <div>
        <strong>${a.brand} ${a.caliber}</strong><br>
        <small>${a.quantity} rounds ${a.grain ? '• ' + a.grain + 'gr' : ''} ${a.velocity ? '• ' + a.velocity + 'fps' : ''}</small>
      </div>
      <div class="actions">
        <button onclick="editAmmo('${a.id}')" class="primary" style="margin-right:6px;">Edit</button>
        <button onclick="showBallistics('${a.id}')" class="primary" style="margin-right:6px;">Chart</button>
        <button onclick="deleteAmmo('${a.id}')" class="danger">Delete</button>
      </div>
    </div>
  `).join('') || `<div class="placeholder"><img src="empty-ammo.jpg" alt=""><p>${q || cal ? 'No matches.' : 'No ammo lots yet.<br>Add some above.'}</p></div>`;
}

function editAmmo(id) {
  const a = data.ammo.find(x => x.id === id);
  if (!a) return;
  const brand = prompt('Brand', a.brand);
  if (brand === null) return;
  const caliber = prompt('Caliber', a.caliber);
  if (caliber === null) return;
  const quantity = prompt('Quantity', a.quantity);
  if (quantity === null) return;
  const low = prompt('Low stock warning at (0 to disable)', a.lowThreshold || 0);
  a.brand = brand.trim() || a.brand;
  a.caliber = caliber.trim() || a.caliber;
  a.quantity = parseInt(quantity) || a.quantity;
  a.lowThreshold = parseInt(low) || 0;
  saveData();
  renderAmmoList();
  updateAmmoFilter();
}

function deleteAmmo(id) {
  if (confirm('Delete this ammo lot?')) {
    data.ammo = data.ammo.filter(a => a.id !== id);
    saveData();
    renderAmmoList();
  }
}

function renderRange(container) {
  const firearmOptions = data.firearms.map(f => `<option value="${f.id}">${f.make} ${f.model}</option>`).join('');
  container.innerHTML = `
    <div class="card">
      <h3>Log Range Visit</h3>
      <form id="range-form">
        <input name="date" type="date" required value="${new Date().toISOString().slice(0,10)}">
        <input name="location" placeholder="Location / Range name">
        <select name="firearm" multiple size="4">${firearmOptions}</select>
        <small>Hold Ctrl/Cmd to select multiple</small>
        <input name="rounds" type="number" placeholder="Rounds fired" required min="1">
        <input name="expenses" type="number" step="0.01" placeholder="Expenses">
        <textarea name="notes" placeholder="Notes" rows="2"></textarea>
        <label style="font-size:0.85rem; color:#aaa;">Target photos (multiple)</label>
        <input name="targetPhotos" type="file" accept="image/*" multiple>
        <button type="submit" class="primary">Log Visit</button>
      </form>
    </div>
    <div id="range-list"></div>
  `;

  document.getElementById('range-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const selected = Array.from(e.target.firearm.selectedOptions).map(o => o.value);
    const log = {
      id: uuid(),
      date: fd.get('date'),
      location: fd.get('location'),
      firearms: selected,
      rounds: parseInt(fd.get('rounds')),
      expenses: fd.get('expenses'),
      notes: fd.get('notes'),
      targetPhotos: []
    };

    const files = fd.getAll('targetPhotos');
    for (const file of files) {
      if (file && file.size) {
        log.targetPhotos.push(await resizeImage(file));
      }
    }

    data.rangeLogs.push(log);
    saveData();
    e.target.reset();
    renderRangeList();
  };

  renderRangeList();
}

function renderRangeList() {
  const list = document.getElementById('range-list');
  if (!list) return;
  list.innerHTML = data.rangeLogs.slice().reverse().map(log => {
    const thumbs = (log.targetPhotos || (log.targetPhoto ? [log.targetPhoto] : [])).map(src => `<img src="${src}" alt="Target" style="max-width:70px; border-radius:6px; margin-right:4px;">`).join('');
    return `
    <div class="card list-item">
      <div style="display:flex; gap:4px; flex-wrap:wrap;">${thumbs}</div>
      <div>
        <strong>${log.date}</strong> — ${log.location || 'Range'}<br>
        <small>${log.rounds} rounds ${log.notes ? '• ' + log.notes.slice(0,40) : ''}</small>
      </div>
      <div class="actions">
        <button onclick="compareTargets('${log.id}')" class="primary" style="margin-right:6px;">Compare</button>
        <button onclick="editRange('${log.id}')" class="primary" style="margin-right:6px;">Edit</button>
        <button onclick="deleteRange('${log.id}')" class="danger">Delete</button>
      </div>
    </div>
  `}).join('') || '<p class="placeholder">No range visits yet.</p>';
}

function compareTargets(id) {
  const current = data.rangeLogs.find(l => l.id === id);
  if (!current) return;
  const photos = current.targetPhotos || (current.targetPhoto ? [current.targetPhoto] : []);
  if (!photos.length) {
    alert('No target photos on this session.');
    return;
  }

  const others = data.rangeLogs.filter(l => l.id !== id && ((l.targetPhotos && l.targetPhotos.length) || l.targetPhoto));
  const options = others.map(l => `<option value="${l.id}">${l.date} — ${l.location || 'Range'}</option>`).join('');

  const html = `
    <div class="card">
      <h3>Compare Targets</h3>
      <p style="font-size:0.85rem; color:#aaa;">${current.date} — ${current.location || 'Range'}</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin:12px 0;">
        ${photos.map(src => `<img src="${src}" style="max-width:140px; border-radius:8px;">`).join('')}
      </div>
      ${others.length ? `
        <select id="compare-select" style="margin:8px 0;">
          <option value="">Compare with another session...</option>
          ${options}
        </select>
        <div id="compare-result"></div>
      ` : '<p style="font-size:0.85rem; color:#666;">No other sessions with photos yet.</p>'}
      <button onclick="showView('range')" class="primary" style="width:100%; margin-top:12px;">Back</button>
    </div>
  `;
  document.getElementById('app').innerHTML = html;

  const sel = document.getElementById('compare-select');
  if (sel) {
    sel.onchange = () => {
      const other = data.rangeLogs.find(l => l.id === sel.value);
      const box = document.getElementById('compare-result');
      if (!other) { box.innerHTML = ''; return; }
      const otherPhotos = other.targetPhotos || (other.targetPhoto ? [other.targetPhoto] : []);
      box.innerHTML = `
        <p style="font-size:0.85rem; color:#aaa; margin-top:12px;">${other.date} — ${other.location || 'Range'}</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${otherPhotos.map(src => `<img src="${src}" style="max-width:140px; border-radius:8px;">`).join('')}
        </div>
      `;
    };
  }
}

window.compareTargets = compareTargets;

function editRange(id) {
  const log = data.rangeLogs.find(x => x.id === id);
  if (!log) return;
  const location = prompt('Location', log.location || '');
  if (location === null) return;
  const notes = prompt('Notes', log.notes || '');
  log.location = location;
  log.notes = notes;
  saveData();
  renderRangeList();
}

function deleteRange(id) {
  if (confirm('Delete this range log?')) {
    data.rangeLogs = data.rangeLogs.filter(r => r.id !== id);
    saveData();
    renderRangeList();
  }
}

function renderTraining(container) {
  container.innerHTML = `
    <div class="card">
      <h3>Training Videos</h3>
      <p style="font-size:0.9rem; color:#aaa; margin-bottom:12px;">Search for technique, drills, or safety videos. Opens on YouTube.</p>
      <form id="training-form">
        <input name="q" placeholder="e.g. pistol fundamentals, dry fire, reloads...">
        <button type="submit" class="primary">Search</button>
      </form>
    </div>
    <div id="training-results" class="card placeholder">
      <p>Search above for training videos.</p>
    </div>
  `;

  document.getElementById('training-form').onsubmit = (e) => {
    e.preventDefault();
    const q = e.target.q.value.trim();
    if (!q) return;
    const url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q + ' shooting training');
    window.open(url, '_blank');
    document.getElementById('training-results').innerHTML = `
      <p>Opened YouTube search for:<br><strong>${q}</strong></p>
      <button onclick="window.open('${url}', '_blank')" class="primary" style="margin-top:12px;">Open Again</button>
    `;
  };
}

function renderAccessories(container) {
  const types = [
    { key: 'magazine', label: 'Magazines' },
    { key: 'light', label: 'Weapon Lights' },
    { key: 'sling', label: 'Slings' },
    { key: 'foregrip', label: 'Foregrips' },
    { key: 'handstop', label: 'Handstops' },
    { key: 'brace', label: 'Pistol Braces' },
    { key: 'stock', label: 'Stocks' }
  ];

  container.innerHTML = `
    <div class="card">
      <h3>Quick Add</h3>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        ${types.map(t => `<button onclick="quickAddAccessory('${t.key}')" class="primary" style="font-size:0.85rem;">+ ${t.label}</button>`).join('')}
      </div>
    </div>
    <div class="card" style="padding:12px;">
      <input id="acc-search" placeholder="Search accessories..." style="width:100%; margin:0;">
    </div>
    <div id="accessory-list"></div>
  `;

  document.getElementById('acc-search').oninput = () => renderAccessoryList();
  renderAccessoryList();
}

function quickAddAccessory(type) {
  const labels = {
    magazine: 'Magazine',
    light: 'Weapon Light',
    sling: 'Sling',
    foregrip: 'Foregrip',
    handstop: 'Handstop',
    brace: 'Pistol Brace',
    stock: 'Stock'
  };
  const name = prompt(`${labels[type]} name / model?`);
  if (!name) return;
  const qty = prompt('Quantity?', '1');
  if (!qty) return;
  const notes = prompt('Notes (optional)', '') || '';

  data.accessories.push({
    id: uuid(),
    type,
    name: name.trim(),
    quantity: parseInt(qty) || 1,
    notes
  });
  saveData();
  renderAccessoryList();
}

function renderAccessoryList() {
  const list = document.getElementById('accessory-list');
  if (!list) return;
  const q = (document.getElementById('acc-search')?.value || '').toLowerCase();
  const filtered = data.accessories.filter(a =>
    !q || `${a.name} ${a.type} ${a.notes}`.toLowerCase().includes(q)
  );

  const typeLabels = {
    magazine: 'Magazine',
    light: 'Light',
    sling: 'Sling',
    foregrip: 'Foregrip',
    handstop: 'Handstop',
    brace: 'Brace',
    stock: 'Stock'
  };

  list.innerHTML = filtered.map(a => `
    <div class="card list-item">
      <div>
        <strong>${a.name}</strong><br>
        <small>${typeLabels[a.type] || a.type} • Qty ${a.quantity}${a.notes ? ' • ' + a.notes.slice(0,30) : ''}</small>
      </div>
      <div class="actions">
        <button onclick="editAccessory('${a.id}')" class="primary" style="margin-right:6px;">Edit</button>
        <button onclick="deleteAccessory('${a.id}')" class="danger">Delete</button>
      </div>
    </div>
  `).join('') || `<div class="placeholder"><p>${q ? 'No matches.' : 'No accessories yet.<br>Use the quick add buttons above.'}</p></div>`;
}

function editAccessory(id) {
  const a = data.accessories.find(x => x.id === id);
  if (!a) return;
  const name = prompt('Name / model', a.name);
  if (name === null) return;
  const qty = prompt('Quantity', a.quantity);
  if (qty === null) return;
  const notes = prompt('Notes', a.notes || '');
  a.name = name.trim() || a.name;
  a.quantity = parseInt(qty) || a.quantity;
  a.notes = notes;
  saveData();
  renderAccessoryList();
}

function deleteAccessory(id) {
  if (confirm('Delete this accessory?')) {
    data.accessories = data.accessories.filter(a => a.id !== id);
    saveData();
    renderAccessoryList();
  }
}

function renderRanges(container) {
  container.innerHTML = `
    <div class="card">
      <h3>Ranges Near Me</h3>
      <p style="font-size:0.9rem; color:#aaa; margin-bottom:16px;">Find local shooting ranges using your location. Opens results in Google Maps.</p>
      <button onclick="findRanges()" class="primary" style="width:100%;">Find Ranges Near Me</button>
    </div>
    <div class="card placeholder">
      <p>Tap the button above to search for ranges nearby.</p>
    </div>
  `;
}

function findRanges() {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported on this device.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const url = `https://www.google.com/maps/search/shooting+range/@${latitude},${longitude},12z`;
      window.open(url, '_blank');
    },
    (err) => {
      alert('Could not get your location. Make sure location permission is allowed.');
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function renderMore(container) {
  container.innerHTML = `
    <div class="card">
      <h3>Backup & Data</h3>
      <button onclick="exportData()" class="primary" style="width:100%; margin-bottom:8px;">Export JSON Backup</button>
      <button onclick="exportCSV()" class="primary" style="width:100%; margin-bottom:16px;">Export CSV (Firearms + Ammo)</button>
      <input type="file" id="import-file" accept=".json" style="margin-bottom:8px;">
      <button onclick="importData()" class="primary" style="width:100%; margin-bottom:16px;">Import JSON</button>
      <hr style="border:0; border-top:1px solid #333; margin:12px 0;">
      <h4 style="margin-bottom:8px;">Import from Excel / CSV</h4>
      <p style="font-size:0.85rem; color:#aaa; margin-bottom:8px;">Export your spreadsheet as CSV or upload .xlsx / .xls directly. Common column names are matched automatically (Make, Model, Caliber, Brand, Quantity, etc.).</p>
      <input type="file" id="excel-file" accept=".csv,.xlsx,.xls" style="margin-bottom:8px;">
      <button onclick="importExcel()" class="primary" style="width:100%; margin-bottom:16px;">Import Excel / CSV</button>
      <button onclick="clearData()" class="danger" style="width:100%;">Clear All Data</button>
    </div>
    <div class="card placeholder">
      <h3>Target Journal</h3>
      <p>Coming soon — photo capture and historical review of targets.</p>
    </div>
    <div class="card placeholder">
      <h3>Knowledge Center</h3>
      <p>Coming soon — curated safe storage and education content.</p>
    </div>
    <div class="card">
      <p><small>All data is stored only in your browser’s localStorage. Nothing leaves your device.</small></p>
      <p style="margin-top:12px;"><small><a href="privacy.html" target="_blank" style="color:#8bc34a;">Privacy Policy</a> · <a href="terms.html" target="_blank" style="color:#8bc34a;">Terms of Use</a></small></p>
    </div>
  `;
}

function exportCSV() {
  const firearmHeaders = ['Make','Model','Caliber','Serial','Purchase Date','Notes'];
  const firearmRows = data.firearms.map(f => [
    f.make || '', f.model || '', f.caliber || '', f.serial || '', f.purchaseDate || '', (f.notes || '').replace(/\n/g, ' ')
  ]);
  const ammoHeaders = ['Brand','Caliber','Quantity','Grain','Cost','Purchase Date','Low Threshold'];
  const ammoRows = data.ammo.map(a => [
    a.brand || '', a.caliber || '', a.quantity || '', a.grain || '', a.cost || '', a.purchaseDate || '', a.lowThreshold || ''
  ]);

  const csvFirearms = [firearmHeaders, ...firearmRows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const csvAmmo = [ammoHeaders, ...ammoRows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');

  const blob = new Blob([csvFirearms + '\n\n' + csvAmmo], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `shoot-house-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
}

function exportData() {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `shoot-house-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}

function importData() {
  const file = document.getElementById('import-file').files[0];
  if (!file) return alert('Select a JSON file first.');
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (imported.firearms && imported.ammo && imported.rangeLogs) {
        data = imported;
        saveData();
        alert('Import successful!');
        showView('dashboard');
      } else alert('Invalid backup file.');
    } catch { alert('Could not parse file.'); }
  };
  reader.readAsText(file);
}

function importExcel() {
  const file = document.getElementById('excel-file').files[0];
  if (!file) return alert('Select a CSV or Excel file first.');

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      let rows = [];
      const name = file.name.toLowerCase();

      if (name.endsWith('.csv')) {
        const text = e.target.result;
        rows = parseCSV(text);
      } else {
        // Load SheetJS dynamically
        if (!window.XLSX) {
          await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
          });
        }
        const wb = XLSX.read(e.target.result, { type: 'array' });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      }

      if (!rows.length) return alert('No data found in the file.');

      let addedFirearms = 0;
      let addedAmmo = 0;

      rows.forEach(row => {
        const r = normalizeRow(row);
        // Detect type
        if (r.make && r.model) {
          data.firearms.push({
            id: uuid(),
            make: r.make,
            model: r.model,
            caliber: r.caliber || '',
            serial: r.serial || '',
            purchaseDate: r.date || '',
            notes: r.notes || '',
            photo: null
          });
          addedFirearms++;
        } else if (r.brand && (r.quantity || r.caliber)) {
          data.ammo.push({
            id: uuid(),
            brand: r.brand,
            caliber: r.caliber || '',
            quantity: parseInt(r.quantity) || 0,
            grain: r.grain || '',
            cost: r.cost || '',
            purchaseDate: r.date || ''
          });
          addedAmmo++;
        }
      });

      saveData();
      alert(`Import complete!\n${addedFirearms} firearms\n${addedAmmo} ammo lots`);
      showView('dashboard');
    } catch (err) {
      console.error(err);
      alert('Could not read the file. Try saving it as CSV from Excel.');
    }
  };

  if (file.name.toLowerCase().endsWith('.csv')) {
    reader.readAsText(file);
  } else {
    reader.readAsArrayBuffer(file);
  }
}

function normalizeRow(row) {
  const map = {};
  Object.keys(row).forEach(k => {
    const key = k.toLowerCase().trim();
    const val = String(row[k] || '').trim();
    if (!val) return;
    if (key.includes('make') || key === 'manufacturer') map.make = val;
    else if (key.includes('model')) map.model = val;
    else if (key.includes('caliber') || key.includes('calibre') || key === 'cal') map.caliber = val;
    else if (key.includes('serial')) map.serial = val;
    else if (key.includes('brand')) map.brand = val;
    else if (key.includes('quantity') || key.includes('qty') || key.includes('rounds') || key === 'count') map.quantity = val;
    else if (key.includes('grain')) map.grain = val;
    else if (key.includes('cost') || key.includes('price')) map.cost = val;
    else if (key.includes('date') || key.includes('purchased')) map.date = val;
    else if (key.includes('note')) map.notes = val;
  });
  return map;
}

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return [];
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const obj = {};
    headers.forEach((h, i) => obj[h] = values[i] || '');
    return obj;
  });
}
function clearData() {
  if (confirm('This will permanently delete all local data. Export first if needed.')) {
    data = { firearms: [], ammo: [], rangeLogs: [] };
    saveData();
    showView('dashboard');
  }
}

async function resizeImage(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const max = 800;
      let w = img.width, h = img.height;
      if (w > h) { if (w > max) { h *= max / w; w = max; } }
      else { if (h > max) { w *= max / h; h = max; } }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  document.querySelectorAll('.menu-item').forEach(btn => {
    btn.onclick = () => showView(btn.dataset.view);
  });
  document.getElementById('logo-btn').onclick = () => {
    document.getElementById('menu').classList.toggle('hidden');
  };
  showView('dashboard');

  if (!localStorage.getItem('shootHouseOnboarded')) {
    setTimeout(startTutorial, 600);
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});

function startTutorial() {
  const steps = [
    { text: 'Tap the logo to open the menu and switch between sections.', target: '#logo-btn' },
    { text: 'The Dashboard shows your totals and recent activity.', target: null },
    { text: 'Add firearms, ammo, and range sessions from their tabs.', target: null },
    { text: 'Everything stays only on this device. Thanks for using Shoot House!', target: null }
  ];
  let i = 0;

  const overlay = document.createElement('div');
  overlay.id = 'tutorial';
  overlay.innerHTML = `
    <div class="tutorial-box">
      <p id="tut-text"></p>
      <button id="tut-next" class="primary">Next</button>
    </div>
  `;
  document.body.appendChild(overlay);

  function show() {
    document.getElementById('tut-text').textContent = steps[i].text;
    document.getElementById('tut-next').textContent = i === steps.length - 1 ? 'Got it' : 'Next';
  }
  show();

  document.getElementById('tut-next').onclick = () => {
    i++;
    if (i >= steps.length) {
      overlay.remove();
      localStorage.setItem('shootHouseOnboarded', '1');
    } else {
      show();
    }
  };
}
window.deleteFirearm = deleteFirearm;
window.editFirearm = editFirearm;
window.editSuppressor = editSuppressor;
window.deleteSuppressor = deleteSuppressor;
window.quickAddAccessory = quickAddAccessory;
window.editAccessory = editAccessory;
window.deleteAccessory = deleteAccessory;
function showBallistics(id) {
  const a = data.ammo.find(x => x.id === id);
  if (!a || !a.velocity || !a.bc) {
    alert('Add muzzle velocity and ballistic coefficient to this ammo lot to see the chart.');
    return;
  }
  // Simple G1 approximation
  const ranges = [0, 50, 100, 150, 200, 300];
  const g = 32.174; // ft/s²
  const rows = ranges.map(yards => {
    const dist = yards * 3; // feet
    const t = dist / a.velocity;
    const drop = 0.5 * g * t * t * 12; // inches
    const vel = a.velocity * Math.exp(-a.bc * yards / 1000); // rough drag
    const energy = (a.grain * vel * vel) / 450240;
    return `<tr><td>${yards}</td><td>${Math.round(vel)}</td><td>${Math.round(energy)}</td><td>${drop.toFixed(1)}</td></tr>`;
  }).join('');

  const html = `
    <div class="card">
      <h3>${a.brand} ${a.caliber} ${a.grain || ''}gr</h3>
      <p style="font-size:0.85rem; color:#aaa;">Velocity: ${a.velocity} fps • BC: ${a.bc}</p>
      <table style="width:100%; margin-top:12px; border-collapse:collapse; font-size:0.9rem;">
        <tr style="border-bottom:1px solid #333;"><th style="text-align:left;">Yards</th><th>Vel</th><th>Energy</th><th>Drop (in)</th></tr>
        ${rows}
      </table>
      <p style="font-size:0.75rem; color:#666; margin-top:12px;">Approximate G1 values. Actual results vary with conditions.</p>
      <button onclick="showView('ammo')" class="primary" style="width:100%; margin-top:12px;">Back</button>
    </div>
  `;
  document.getElementById('app').innerHTML = html;
}

window.showBallistics = showBallistics;
window.editAmmo = editAmmo;
window.deleteAmmo = deleteAmmo;
window.editRange = editRange;
window.deleteRange = deleteRange;
window.exportData = exportData;
window.exportCSV = exportCSV;
window.importData = importData;
window.importExcel = importExcel;
window.clearData = clearData;