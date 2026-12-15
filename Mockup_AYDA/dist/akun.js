// Halaman akun peserta (preview): menu header, lihat kata sandi, dan alur formulir.
// Data formulir tidak dikirim ke mana pun; semuanya berhenti di browser.

const header = document.querySelector(".site-header");
const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector("#main-nav");
const mobile = window.matchMedia("(max-width: 850px)");

// Perilaku header sama dengan beranda: menu mobile dan header melayang saat menggulir ke atas.
if (header && menu && nav) {
  let lastScrollTop = Math.max(window.scrollY, 0);
  let headerFrame = 0;

  const setMenu = (isOpen) => {
    menu.setAttribute("aria-expanded", String(isOpen));
    menu.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
    header.classList.toggle("is-open", isOpen);
  };

  const updateHeader = () => {
    const scrollTop = Math.max(window.scrollY, 0);
    const travel = scrollTop - lastScrollTop;
    if (scrollTop <= 1) {
      header.classList.remove("is-sticky");
      lastScrollTop = scrollTop;
    } else if (Math.abs(travel) >= 6) {
      if (!header.classList.contains("is-open")) {
        header.classList.toggle("is-sticky", travel < 0 && scrollTop >= header.offsetHeight);
      }
      lastScrollTop = scrollTop;
    }
  };

  menu.hidden = false;
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") === "false"));
  nav.addEventListener("click", (event) => {
    if (mobile.matches && event.target.closest("a")) setMenu(false);
  });
  header.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !header.classList.contains("is-open")) return;
    event.preventDefault();
    setMenu(false);
    menu.focus();
  });
  mobile.addEventListener("change", () => setMenu(false));
  window.addEventListener("scroll", () => {
    if (headerFrame) return;
    headerFrame = requestAnimationFrame(() => {
      headerFrame = 0;
      updateHeader();
    });
  }, { passive: true });
  updateHeader();
}

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  const input = document.getElementById(button.getAttribute("aria-controls"));
  if (!input) return;
  button.hidden = false;
  button.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "Sembunyikan" : "Tampilkan";
    button.setAttribute("aria-pressed", String(show));
  });
});

// Masuk dan daftar: validasi bawaan browser, lalu lanjut ke halaman berikutnya.
document.querySelectorAll("form[data-next]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (form.reportValidity()) window.location.href = form.dataset.next;
  });
});

const resetForm = document.querySelector("[data-reset]");
if (resetForm) {
  resetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!resetForm.reportValidity()) return;
    resetForm.querySelector("[data-reset-fields]").hidden = true;
    resetForm.querySelector("[data-reset-submit]").hidden = true;
    resetForm.querySelector("[data-reset-done]").hidden = false;
  });
}

// Akun saya: pilih berkas lalu kirim. Berkas tidak diunggah ke server.
const upload = document.querySelector("[data-upload]");
if (upload) {
  const status = document.querySelector("[data-upload-status]");
  const step = document.querySelector("[data-upload-step]");

  upload.querySelectorAll('input[type="file"]').forEach((input) => {
    const output = document.getElementById(input.dataset.output);
    const min = Number(input.dataset.min || 0);
    const max = Number(input.dataset.max || 0);
    input.addEventListener("change", () => {
      const files = [...input.files];
      output.textContent = files.length ? files.map((file) => file.name).join(", ") : "Belum ada file";
      output.classList.toggle("is-set", files.length > 0);
      const outOfRange = files.length && ((min && files.length < min) || (max && files.length > max));
      input.setCustomValidity(outOfRange ? `Pilih ${min}–${max} file board.` : "");
    });
  });

  upload.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!upload.reportValidity()) return;
    status.textContent = "Terkirim";
    status.classList.add("is-done");
    if (step) {
      step.classList.replace("is-current", "is-done");
      step.removeAttribute("aria-current");
      step.firstElementChild.textContent = "Hari ini";
      step.lastElementChild.textContent = "Karya terkirim";
    }
  });
}
