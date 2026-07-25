/**
 * FinTrack - Login & Authentication Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check URL query parameters for mode=register
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('mode') === 'register') {
    switchAuthTab('register');
  }

  // Bind Login Form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const submitBtn = document.getElementById('loginSubmitBtn');

      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing in...';
        await FinTrackAuth.login(email, password);
        FinTrackUI.showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => window.location.href = './dashboard.html', 800);
      } catch (err) {
        console.error('Login error:', err);
        FinTrackUI.showToast(err.message || 'Login failed', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Sign In';
      }
    });
  }

  // Bind Register Form
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value;
      const confirmPassword = document.getElementById('regConfirmPassword').value;
      const submitBtn = document.getElementById('regSubmitBtn');

      if (password !== confirmPassword) {
        FinTrackUI.showToast('Passwords do not match', 'error');
        return;
      }

      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating account...';
        await FinTrackAuth.register(fullName, email, password);
        FinTrackUI.showToast('Account created! Redirecting to Dashboard...', 'success');
        setTimeout(() => window.location.href = './dashboard.html', 800);
      } catch (err) {
        console.error('Register error:', err);
        FinTrackUI.showToast(err.message || 'Registration failed', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Account';
      }
    });
  }

  // Bind Forgot Password Form
  const forgotForm = document.getElementById('forgotPasswordForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('resetEmail').value.trim();
      try {
        await FinTrackAuth.resetPassword(email);
        FinTrackUI.closeModal('forgotPasswordModal');
        FinTrackUI.showToast('Password reset link sent to ' + email, 'info');
      } catch (err) {
        FinTrackUI.showToast(err.message || 'Reset failed', 'error');
      }
    });
  }
});

function switchAuthTab(mode) {
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (mode === 'register') {
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
  } else {
    tabRegister.classList.remove('active');
    tabLogin.classList.add('active');
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
  }
}

function togglePasswordVisibility(inputId, icon) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-solid fa-eye-slash password-toggle-icon';
  } else {
    input.type = 'password';
    icon.className = 'fa-solid fa-eye password-toggle-icon';
  }
}

function showForgotPasswordModal(e) {
  e.preventDefault();
  FinTrackUI.openModal('forgotPasswordModal');
}

async function handleGoogleSignIn() {
  try {
    await FinTrackAuth.loginWithGoogle();
    FinTrackUI.showToast('Signed in with Google! Redirecting...', 'success');
    setTimeout(() => window.location.href = './dashboard.html', 800);
  } catch (err) {
    console.error('Google Sign in error:', err);
    FinTrackUI.showToast(err.message || 'Google Sign-in failed', 'error');
  }
}
