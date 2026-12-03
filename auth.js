async function postAuth(url, payload) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload)
    });
  } catch {
    throw new Error('Cannot reach the PennyPath server. Start it with "node server.js" in the project folder, then open http://localhost:5000. Do not use VS Code Live Server.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('The page is not connected to the PennyPath backend. Stop Live Server, run "node server.js" in the PennyPath folder, and open http://localhost:5000.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status}). Please try again.`);
  return data;
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    const message = document.getElementById('authMessage');
    const button = loginForm.querySelector('button[type="submit"]');
    message.textContent = '';
    button.disabled = true;
    button.textContent = 'Signing in…';
    try {
      await postAuth('/api/login', {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
      });
      const next = new URLSearchParams(location.search).get('next');
      location.href = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboardd.html';
    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
      button.textContent = 'Sign in';
    }
  });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async event => {
    event.preventDefault();
    const message = document.getElementById('authMessage');
    const button = registerForm.querySelector('button[type="submit"]');
    message.textContent = '';
    button.disabled = true;
    button.textContent = 'Creating account…';
    try {
      await postAuth('/api/register', {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
      });
      location.href = '/dashboardd.html';
    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
      button.textContent = 'Create account';
    }
  });
}

document.querySelectorAll('[data-logout]').forEach(button => button.addEventListener('click', async () => {
  button.disabled = true;
  try {
    await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' });
  } finally {
    location.href = '/index.html';
  }
}));
