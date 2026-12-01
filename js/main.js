/**
 * Soul of Speaking for Magnetic Communication
 * Vanilla JS interactions: navbar, mobile drawer, scroll reveal, countdown, clipboard, WhatsApp form
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initCountdown('2026-12-19T08:30:00+07:00');
  initCopyRekening();
  initRegistrationForm();
});

function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const updateNavbarState = () => {
    if (window.scrollY > 36) {
      navbar.classList.add('bg-obsidian/85', 'backdrop-blur-xl', 'border-white/10', 'shadow-lg');
      navbar.classList.remove('border-transparent');
    } else {
      navbar.classList.remove('bg-obsidian/85', 'backdrop-blur-xl', 'border-white/10', 'shadow-lg');
      navbar.classList.add('border-transparent');
    }
  };

  updateNavbarState();
  window.addEventListener('scroll', updateNavbarState, { passive: true });
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('icon-open');
  const iconClose = document.getElementById('icon-close');

  if (!toggleBtn || !mobileMenu) return;

  const setOpen = (isOpen) => {
    mobileMenu.classList.toggle('hidden', !isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', isOpen);
      iconClose.classList.toggle('hidden', !isOpen);
    }
  };

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = !mobileMenu.classList.contains('hidden');
    setOpen(!isCurrentlyOpen);
  });

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });
}

function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  elements.forEach((el) => observer.observe(el));
}

function initCountdown(targetIsoString) {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const targetTime = new Date(targetIsoString).getTime();
  const pad = (value) => String(value).padStart(2, '0');

  const tick = () => {
    const diff = targetTime - Date.now();

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      return false;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minsEl.textContent = pad(mins);
    secsEl.textContent = pad(secs);
    return true;
  };

  if (tick()) {
    const timerId = window.setInterval(() => {
      if (!tick()) {
        window.clearInterval(timerId);
      }
    }, 1000);
  }
}

function initCopyRekening() {
  const copyBtn = document.getElementById('copy-rek-btn');
  const copyLabel = document.getElementById('copy-rek-label');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', async () => {
    const rekening = copyBtn.dataset.rek || '1270077897237';
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(rekening);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const tempInput = document.createElement('input');
      tempInput.value = rekening;
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(tempInput);
    }

    if (copied) {
      showToast('No. Rekening Mandiri (1270077897237) berhasil disalin');
      if (copyLabel) {
        const originalText = copyLabel.textContent;
        copyLabel.textContent = 'Tersalin!';
        window.setTimeout(() => {
          copyLabel.textContent = originalText;
        }, 2200);
      }
    } else {
      showToast('Silakan salin manual: 1270077897237');
    }
  });
}

function initRegistrationForm() {
  const form = document.getElementById('wa-registration-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = (document.getElementById('reg-name')?.value || '').trim();
    const phone = (document.getElementById('reg-phone')?.value || '').trim();
    const city = (document.getElementById('reg-city')?.value || '').trim();
    const goal = (document.getElementById('reg-goal')?.value || '').trim();

    if (!name || !phone) {
      showToast('Mohon lengkapi Nama Lengkap dan No. WhatsApp Anda.');
      return;
    }

    const lines = [
      'Halo Admin The Soul of Speaking Indonesia,',
      'Saya ingin mendaftar Workshop *Soul of Speaking for Magnetic Communication* (19–20 Desember 2026 | Swiss-Belhotel Pondok Indah, Jakarta).',
      '',
      `• Nama Lengkap: ${name}`,
      `• No. WhatsApp: ${phone}`,
    ];

    if (city) {
      lines.push(`• Domisili: ${city}`);
    }
    if (goal) {
      lines.push(`• Harapan: ${goal}`);
    }

    lines.push('', 'Mohon info langkah selanjutnya untuk konfirmasi pendaftaran. Terima kasih.');

    const encodedMessage = encodeURIComponent(lines.join('\n'));
    const waUrl = `https://wa.me/628813012011?text=${encodedMessage}`;

    showToast('Mengarahkan ke WhatsApp Pendaftaran...');
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });
}

let toastTimeoutId = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
  toast.classList.add('opacity-100', 'translate-y-0');

  if (toastTimeoutId) {
    window.clearTimeout(toastTimeoutId);
  }

  toastTimeoutId = window.setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
  }, 3000);
}
