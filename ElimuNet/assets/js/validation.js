const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const showError = (input, message) => {
  const group = input.closest('.form-group');
  const error = group?.querySelector('.error-text');
  if (error) {
    error.textContent = message;
  }
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
};

const API_BASE = 'http://localhost:4000/api';

const saveSession = ({ token, user }) => {
  localStorage.setItem('elimunetToken', token);
  localStorage.setItem('elimunetUser', JSON.stringify(user));
};

const validateLogin = () => {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let isValid = true;

    const emailInput = form.email;
    const passwordInput = form.password;

    if (!emailPattern.test(emailInput.value.trim())) {
      showError(emailInput, 'Please enter a valid email address.');
      isValid = false;
    } else {
      showError(emailInput, '');
    }

    if (passwordInput.value.trim().length < 6) {
      showError(passwordInput, 'Password must be at least 6 characters.');
      isValid = false;
    } else {
      showError(passwordInput, '');
    }

    if (!isValid) return;

    fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailInput.value.trim(),
        password: passwordInput.value.trim()
      })
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) {
          showError(passwordInput, data.error || 'Unable to login. Try again.');
          return;
        }
        saveSession(data);
        window.location.href = 'dashboard.html';
      })
      .catch(() => {
        showError(passwordInput, 'Network error. Please try again.');
      });
  });
};

const calculateStrength = (password) => {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return (score / 4) * 100;
};

const validateRegister = () => {
  const form = document.getElementById('register-form');
  if (!form) return;

  const strengthBar = document.querySelector('.password-strength span');

  form.password.addEventListener('input', (event) => {
    const percent = calculateStrength(event.target.value);
    if (strengthBar) {
      strengthBar.style.width = `${percent}%`;
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let isValid = true;

    const requiredFields = ['fullName', 'email', 'role', 'password', 'confirmPassword'];
    requiredFields.forEach((name) => {
      const input = form[name];
      if (!input.value.trim()) {
        showError(input, 'This field is required.');
        isValid = false;
      } else {
        showError(input, '');
      }
    });

    if (form.email.value && !emailPattern.test(form.email.value.trim())) {
      showError(form.email, 'Please enter a valid email address.');
      isValid = false;
    }

    if (form.password.value && form.password.value.length < 6) {
      showError(form.password, 'Password must be at least 6 characters.');
      isValid = false;
    }

    if (form.password.value !== form.confirmPassword.value) {
      showError(form.confirmPassword, 'Passwords do not match.');
      isValid = false;
    }

    if (!isValid) return;

    fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: form.fullName.value.trim(),
        email: form.email.value.trim(),
        password: form.password.value.trim(),
        role: form.role.value || 'student'
      })
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) {
          showError(form.email, data.error || 'Unable to register. Try again.');
          return;
        }
        if (strengthBar) {
          strengthBar.style.width = '0%';
        }
        saveSession(data);
        window.location.href = 'dashboard.html';
      })
      .catch(() => {
        showError(form.email, 'Network error. Please try again.');
      });
  });
};

const validateProfile = () => {
  const form = document.getElementById('profile-form');
  if (!form) return;

  const feedback = form.querySelector('.form-feedback');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let isValid = true;

    const nameInput = form.fullName;
    const emailInput = form.email;

    if (nameInput.value.trim().length < 3) {
      showError(nameInput, 'Name should be at least 3 characters.');
      isValid = false;
    } else {
      showError(nameInput, '');
    }

    if (!emailPattern.test(emailInput.value.trim())) {
      showError(emailInput, 'Please enter a valid email address.');
      isValid = false;
    } else {
      showError(emailInput, '');
    }

    const optionalFields = ['school', 'phone', 'gender', 'role'];
    optionalFields.forEach((name) => {
      const input = form[name];
      if (!input) return;
      showError(input, '');
    });

    if (isValid) {
      feedback.textContent = 'Profile saved successfully!';
      form.classList.add('validated');
    } else {
      feedback.textContent = 'Fix highlighted fields and try again.';
    }
  });
};

window.addEventListener('DOMContentLoaded', () => {
  validateLogin();
  validateRegister();
  validateProfile();
});
