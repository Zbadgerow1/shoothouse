// Shoot House MVP - local-first PWA
const STORAGE_KEY = 'shootHouseData';

let data = {
  firearms: [],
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
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  const app = document.getElementById('app');
  if (view === 'dashboard') renderDashboard(app);
  else if (view === 'armory') renderArmory(app);
  else if (view === 'ammo') renderAmmo(app);
  else if (view === 'range') renderRange(app);
  else if (view === 'more') renderMore(app);
}

function renderDashboard(container) {
  const totalRounds = data.rangeLogs.reduce((sum, log) => sum + (parseInt(log.rounds) || 0), 0);
  container.innerHTML = `
    <div class="stats">
      <div class="stat"><div class="stat-value">${data.firearms.length}</div><div>Firearms</div></div>
      <div class="stat"><div class="stat-value">${data.ammo.length}</div><div>Ammo Lots</div></div>
      <div class="stat"><div class="stat-value">${data.rangeLogs.length}</div><div>Range Visits</div></div>
      <div class="stat"><div class="stat-value">${totalRounds}</div><div>Total Rounds</div></div>
    </div>
    <div class="card">
      <h3>Recent Activity</h3>
      ${data.rangeLogs.slice(-3).reverse().map(log => `
        <div class="list-item">${log.date} — ${log.location || 'Range'} (${log.rounds || 0} rounds)</div>
      `).join('') || '<p class="placeholder">No range visits yet.</p>'}
    </div>
  `;
}

function renderArmory(container) {
  container.innerHTML = `
    <div class="card">
      <h3>Add Firearm</h3>
      <form id="firearm-form">
        <input name="make" placeholder="Make" required>
        <input name="model" placeholder="Model" required>
        <input name="caliber" placeholder="Caliber" required>
        <input name="serial" placeholder="Serial (stored locally only)" type="password">
        <input name="purchaseDate" type="date">
        <textarea name="notes" placeholder="Notes" rows="2"></textarea>
        <input name="photo" type="file" accept="image/*">
        <button type="submit" class="primary">Add Firearm</button>
      </form>
    </div>
    <div id="firearm-list"></div>
  `;

  document.getElementById('firearm-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const firearm = {
      id: uuid(),
      make: fd.get('make'),
      model: fd.get('model'),
      caliber: fd.get('caliber'),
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
  };

  renderFirearmList();
}

function renderFirearmList() {
  const list = document.getElementById('firearm-list');
  if (!list) return;
  list.innerHTML = data.firearms.map(f => `
    <div class="card list-item">
      ${f.photo ? `<img src="${f.photo}" alt="">` : ''}
      <div>
        <strong>${f.make} ${f.model}</strong><br>
        <small>${f.caliber} ${f.serial ? '• Serial hidden' : ''}</small>
      </div>
      <div class="actions">
        <button onclick="deleteFirearm('${f.id}')" class="danger">Delete</button>
      </div>
    </div>
  `).join('') || `<div class="placeholder"><img src="empty-armory.jpg" alt=""><p>No firearms yet.<br>Add your first one above.</p></div>`;
}

function deleteFirearm(id) {
  if (confirm('Delete this firearm?')) {
    data.firearms = data.firearms.filter(f => f.id !== id);
    saveData();
    renderFirearmList();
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
        <input name="grain" type="number" placeholder="Grain (optional)">
        <input name="cost" type="number" step="0.01" placeholder="Cost">
        <input name="purchaseDate" type="date">
        <button type="submit" class="primary">Add Ammo</button>
      </form>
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
      grain: fd.get('grain'),
      cost: fd.get('cost'),
      purchaseDate: fd.get('purchaseDate')
    });
    saveData();
    e.target.reset();
    renderAmmoList();
  };

  renderAmmoList();
}

function renderAmmoList() {
  const list = document.getElementById('ammo-list');
  if (!list) return;
  list.innerHTML = data.ammo.map(a => `
    <div class="card list-item">
      <div>
        <strong>${a.brand} ${a.caliber}</strong><br>
        <small>${a.quantity} rounds ${a.grain ? '• ' + a.grain + 'gr' : ''}</small>
      </div>
      <button onclick="deleteAmmo('${a.id}')" class="danger">Delete</button>
    </div>
  `).join('') || `<div class="placeholder"><img src="empty-ammo.jpg" alt=""><p>No ammo lots yet.<br>Add some above.</p></div>`;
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
        <button type="submit" class="primary">Log Visit</button>
      </form>
    </div>
    <div id="range-list"></div>
  `;

  document.getElementById('range-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const selected = Array.from(e.target.firearm.selectedOptions).map(o => o.value);
    data.rangeLogs.push({
      id: uuid(),
      date: fd.get('date'),
      location: fd.get('location'),
      firearms: selected,
      rounds: parseInt(fd.get('rounds')),
      expenses: fd.get('expenses'),
      notes: fd.get('notes')
    });
    saveData();
    e.target.reset();
    renderRangeList();
  };

  renderRangeList();
}

function renderRangeList() {
  const list = document.getElementById('range-list');
  if (!list) return;
  list.innerHTML = data.rangeLogs.slice().reverse().map(log => `
    <div class="card list-item">
      <div>
        <strong>${log.date}</strong> — ${log.location || 'Range'}<br>
        <small>${log.rounds} rounds</small>
      </div>
      <button onclick="deleteRange('${log.id}')" class="danger">Delete</button>
    </div>
  `).join('') || '<p class="placeholder">No range visits yet.</p>';
}

function deleteRange(id) {
  if (confirm('Delete this range log?')) {
    data.rangeLogs = data.rangeLogs.filter(r => r.id !== id);
    saveData();
    renderRangeList();
  }
}

function renderMore(container) {
  container.innerHTML = `
    <div class="card">
      <h3>Backup & Data</h3>
      <button onclick="exportData()" class="primary" style="width:100%; margin-bottom:8px;">Export JSON Backup</button>
      <input type="file" id="import-file" accept=".json" style="margin-bottom:8px;">
      <button onclick="importData()" class="primary" style="width:100%; margin-bottom:16px;">Import JSON</button>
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
    </div>
  `;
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
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => showView(btn.dataset.view);
  });
  showView('dashboard');

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});

// Expose for onclick handlers
window.deleteFirearm = deleteFirearm;
window.deleteAmmo = deleteAmmo;
window.deleteRange = deleteRange;
window.exportData = exportData;
window.importData = importData;
window.clearData = clearData;