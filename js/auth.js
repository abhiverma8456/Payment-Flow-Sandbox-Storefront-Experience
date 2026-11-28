const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authStatus = document.getElementById('auth-status');

const EMAIL_RE =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const MOBILE_RE = /^[6-9]\d{9}$/;
const PASSWORD_RE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach((button) => {
    const selected = button.dataset.tab === tab;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-selected', String(selected));
  });

  loginForm.hidden = tab !== 'login';
  registerForm.hidden = tab !== 'register';
  authStatus.textContent = '';
  authStatus.className = 'auth-status';
}

function showAuthMessage(text, type = 'error') {
  authStatus.textContent = text;
  authStatus.className = 'auth-status ' + type;
}

document.querySelectorAll('[data-tab]').forEach((button) => {
  button.addEventListener('click', () => {
    switchAuthTab(button.dataset.tab);
  });
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = new FormData(registerForm);
  const name = data.get('name').trim();
  const email = data.get('email').trim().toLowerCase();
  const mobile = data.get('mobile').trim();
  const password = data.get('password');
  const confirm = data.get('confirmPassword');

  if (name.length < 2) {
    showAuthMessage('Please enter your full name (at least 2 characters).');
    return;
  }
  if (!EMAIL_RE.test(email)) {
    showAuthMessage('Enter a valid email address.');
    return;
  }
  if (!MOBILE_RE.test(mobile)) {
    showAuthMessage(
      'Enter a valid 10-digit Indian mobile number starting with 6–9.',
    );
    return;
  }
  if (!PASSWORD_RE.test(password)) {
    showAuthMessage(
      'Password needs 8+ characters, uppercase, lowercase and a number.',
    );
    return;
  }
  if (password !== confirm) {
    showAuthMessage('Passwords do not match.');
    return;
  }

  const button = registerForm.querySelector('button[type=submit]');
  button.disabled = true;

  try {
    const result = await signUpWithEmail({ email, password, name, mobile });

    if (!result.access_token) {
      showAuthMessage(
        'Email confirmation is enabled in Supabase. Disable Confirm email in Authentication → Sign In / Providers → Email.',
      );
      return;
    }

    showAuthMessage('Account created! You are now signed in.', 'success');
    setTimeout(() => {
      location.href =
        new URLSearchParams(location.search).get('next') || 'index.html';
    }, 700);
  } catch (error) {
    showAuthMessage(error.message);
  } finally {
    button.disabled = false;
  }
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = new FormData(loginForm);
  const email = data.get('identifier').trim().toLowerCase();
  const password = data.get('password');

  if (!EMAIL_RE.test(email)) {
    showAuthMessage('Enter the email address you registered with.');
    return;
  }

  const button = loginForm.querySelector('button[type=submit]');
  button.disabled = true;

  try {
    await signInWithEmail(email, password);
    showAuthMessage('Login successful. Welcome back!', 'success');
    setTimeout(() => {
      location.href =
        new URLSearchParams(location.search).get('next') || 'index.html';
    }, 500);
  } catch (error) {
    showAuthMessage(error.message);
  } finally {
    button.disabled = false;
  }
});

const existingUser = getCurrentUser();

if (existingUser) {
  loginForm.hidden = true;
  registerForm.hidden = true;
  document.querySelector('.auth-tabs').hidden = true;

  const panel = document.getElementById('signed-in-panel');
  panel.hidden = false;
  panel.innerHTML = `
    <div class="profile-mark">FP</div>
    <h2>You're signed in</h2>
    <p class="auth-subtitle">
      ${escapeHTML(existingUser.name)}<br>
      ${escapeHTML(existingUser.email)}<br>
      ${escapeHTML(existingUser.mobile)}
    </p>
    <button class="btn full" id="continue-account">Continue shopping →</button>
    <button class="btn btn-outline full" id="logout-account">Sign out</button>
  `;

  document
    .getElementById('continue-account')
    .addEventListener('click', () => {
      location.href = 'products.html';
    });

  document
    .getElementById('logout-account')
    .addEventListener('click', async (event) => {
      const button = event.currentTarget;
      button.disabled = true;

      try {
        await signOut();
        location.reload();
      } catch (error) {
        showAuthMessage(error.message);
        button.disabled = false;
      }
    });
}
