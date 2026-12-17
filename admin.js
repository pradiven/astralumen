const ADMIN_PASSWORD = 'astralumen2026';
const STORAGE_KEY = 'astralumen_clients';

const loginBox = document.getElementById('login-box');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const logoutLink = document.getElementById('logout-link');
const clientList = document.getElementById('client-list');
const clientForm = document.getElementById('client-form');
const readingForm = document.getElementById('reading-form');
const newClientBtn = document.getElementById('new-client-btn');
const cancelForm = document.getElementById('cancel-form');
const formTitle = document.getElementById('form-title');

function getClients() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveClients(clients) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
}

function isLoggedIn() {
  return sessionStorage.getItem('astralumen_admin') === 'true';
}

function showDashboard() {
  loginBox.style.display = 'none';
  dashboard.style.display = 'block';
  logoutLink.style.display = 'inline';
  renderClients();
}

function showLogin() {
  loginBox.style.display = 'block';
  dashboard.style.display = 'none';
  logoutLink.style.display = 'none';
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const pw = document.getElementById('admin-password').value;
  if (pw === ADMIN_PASSWORD) {
    sessionStorage.setItem('astralumen_admin', 'true');
    showDashboard();
  } else {
    alert('Incorrect password.');
  }
});

logoutLink.addEventListener('click', (e) => {
  e.preventDefault();
  sessionStorage.removeItem('astralumen_admin');
  showLogin();
});

function renderClients() {
  const clients = getClients();
  if (clients.length === 0) {
    clientList.innerHTML = '<div class="placeholder">No readings yet. Create your first one.</div>';
    return;
  }

  clientList.innerHTML = clients
    .sort((a, b) => new Date(b.updated || b.created) - new Date(a.updated || a.created))
    .map(c => `
      <div class="client-item">
        <div class="info">
          <strong>${c.name}</strong><br>
          <small>DOB: ${c.dob} • ${c.published ? '<span class="status-published">Published</span>' : '<span class="status-draft">Draft</span>'}</small>
        </div>
        <div class="actions">
          <button class="btn secondary" onclick="editClient('${c.id}')">Edit</button>
          <button class="btn secondary" onclick="deleteClient('${c.id}')" style="border-color:#f87171; color:#f87171;">Delete</button>
        </div>
      </div>
    `).join('');
}

function editClient(id) {
  const clients = getClients();
  const c = clients.find(x => x.id === id);
  if (!c) return;

  document.getElementById('edit-id').value = c.id;
  document.getElementById('client-name').value = c.name;
  document.getElementById('client-dob').value = c.dob;
  document.getElementById('client-reading').value = c.reading || '';
  document.getElementById('client-published').checked = !!c.published;
  formTitle.textContent = 'Edit Reading';
  clientForm.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteClient(id) {
  if (!confirm('Delete this reading permanently?')) return;
  let clients = getClients();
  clients = clients.filter(c => c.id !== id);
  saveClients(clients);
  renderClients();
}

newClientBtn.addEventListener('click', () => {
  document.getElementById('edit-id').value = '';
  readingForm.reset();
  document.getElementById('client-published').checked = true;
  formTitle.textContent = 'New Reading';
  clientForm.style.display = 'block';
});

cancelForm.addEventListener('click', () => {
  clientForm.style.display = 'none';
  readingForm.reset();
});

readingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('edit-id').value;
  const name = document.getElementById('client-name').value.trim();
  const dob = document.getElementById('client-dob').value;
  const reading = document.getElementById('client-reading').value.trim();
  const published = document.getElementById('client-published').checked;

  if (!name || !dob || !reading) {
    alert('Name, date of birth, and reading are required.');
    return;
  }

  let clients = getClients();
  const now = new Date().toISOString();

  if (id) {
    const idx = clients.findIndex(c => c.id === id);
    if (idx !== -1) {
      clients[idx] = { ...clients[idx], name, dob, reading, published, updated: now };
    }
  } else {
    clients.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      name,
      dob,
      reading,
      published,
      created: now,
      updated: now
    });
  }

  saveClients(clients);
  clientForm.style.display = 'none';
  readingForm.reset();
  renderClients();
});

window.editClient = editClient;
window.deleteClient = deleteClient;

if (isLoggedIn()) {
  showDashboard();
} else {
  showLogin();
}
