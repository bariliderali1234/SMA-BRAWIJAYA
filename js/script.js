/* =========================================================
   SMA Brawijaya — Script Utama
   Menu mobile, filter galeri, validasi formulir, dan UI ringan
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Menu navigasi mobile ---------- */
  var header = document.getElementById("siteHeader");
  var navToggle = document.getElementById("navToggle");
  var primaryNav = document.getElementById("primaryNav");

  function openMenu() {
    if (!header || !navToggle) return;
    header.classList.add("nav-open");
    document.body.classList.add("nav-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Tutup menu navigasi");
  }

  function closeMenu() {
    if (!header || !navToggle) return;
    header.classList.remove("nav-open");
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Buka menu navigasi");
  }

  if (header && navToggle) {
    navToggle.addEventListener("click", function () {
      if (header.classList.contains("nav-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (primaryNav) {
      primaryNav.addEventListener("click", function (event) {
        if (event.target.closest("a") && header.classList.contains("nav-open")) {
          closeMenu();
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("nav-open")) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (header.classList.contains("nav-open") && !header.contains(event.target)) {
        closeMenu();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---------- Efek header & tombol kembali ke atas ---------- */
  var toTop = document.getElementById("toTop");

  function handleScroll() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    if (toTop) {
      toTop.classList.toggle("is-visible", window.scrollY > 520);
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Tahun berjalan di footer ---------- */
  var yearNodes = document.querySelectorAll("[data-year]");
  var currentYear = String(new Date().getFullYear());
  yearNodes.forEach(function (node) {
    node.textContent = currentYear;
  });

  /* ---------- Animasi muncul saat digulir ---------- */
  var revealItems = document.querySelectorAll(".reveal");

  if (revealItems.length && "IntersectionObserver" in window) {
    document.body.classList.add("reveal-ready");

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ---------- Filter galeri ---------- */
  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".filter-btn[data-filter]")
  );
  var galleryItems = Array.prototype.slice.call(
    document.querySelectorAll(".gallery-item[data-category]")
  );
  var galleryCount = document.getElementById("galleryCount");
  var galleryEmpty = document.getElementById("galleryEmpty");

  if (filterButtons.length && galleryItems.length) {
    var applyFilter = function (filter) {
      var visible = 0;

      galleryItems.forEach(function (item) {
        var show = filter === "all" || item.getAttribute("data-category") === filter;
        item.hidden = !show;
        if (show) visible += 1;
      });

      filterButtons.forEach(function (button) {
        var active = button.getAttribute("data-filter") === filter;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (galleryCount) galleryCount.textContent = String(visible);
      if (galleryEmpty) galleryEmpty.hidden = visible !== 0;
    };

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        applyFilter(button.getAttribute("data-filter"));
      });
    });

    applyFilter("all");
  }

  /* ---------- Validasi formulir ---------- */
  var patterns = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    phone: /^(?:\+62|62|0)[0-9\s-]{8,15}$/,
    nisn: /^\d{10}$/
  };

  var messages = {
    required: "Kolom ini wajib diisi.",
    email: "Masukkan alamat email yang valid, contoh: nama@email.com.",
    phone: "Masukkan nomor telepon yang valid, contoh: 081234567890.",
    nisn: "NISN harus terdiri dari 10 digit angka.",
    checked: "Anda harus menyetujui pernyataan ini sebelum melanjutkan."
  };

  function getWrapper(field) {
    return field.closest(".field");
  }

  function clearField(field) {
    var wrapper = getWrapper(field);
    if (wrapper) wrapper.classList.remove("invalid");
    field.removeAttribute("aria-invalid");

    var errorNode = wrapper ? wrapper.querySelector(".field-error") : null;
    if (errorNode) errorNode.textContent = "";
  }

  function validateField(field) {
    var wrapper = getWrapper(field);
    var errorNode = wrapper ? wrapper.querySelector(".field-error") : null;
    var rules = (field.getAttribute("data-rules") || "").split("|").filter(Boolean);
    var message = "";

    if (field.type === "checkbox") {
      if (!field.checked) message = messages.checked;
    } else {
      var value = field.value.trim();
      var isRequired = field.required || rules.indexOf("required") !== -1;

      if (!value) {
        if (isRequired) message = messages.required;
      } else {
        for (var i = 0; i < rules.length; i += 1) {
          var rule = rules[i];
          if (rule === "required") continue;

          if (rule === "email" && !patterns.email.test(value)) {
            message = messages.email;
            break;
          }

          if (rule === "phone" && !patterns.phone.test(value)) {
            message = messages.phone;
            break;
          }

          if (rule === "nisn" && !patterns.nisn.test(value)) {
            message = messages.nisn;
            break;
          }
        }
      }
    }

    if (wrapper) wrapper.classList.toggle("invalid", Boolean(message));
    if (errorNode) errorNode.textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");

    return message === "";
  }

  function getSelectedText(form, name) {
    var field = form.elements[name];
    if (!field) return "-";

    if (field.selectedOptions && field.selectedOptions.length) {
      return field.selectedOptions[0].textContent.trim();
    }

    return field.value.trim() || "-";
  }

  var forms = document.querySelectorAll("form[data-validate]");

  forms.forEach(function (form) {
    var fields = Array.prototype.slice.call(
      form.querySelectorAll("input, select, textarea")
    ).filter(function (field) {
      return field.required || field.getAttribute("data-rules");
    });

    fields.forEach(function (field) {
      field.addEventListener("input", function () {
        var wrapper = getWrapper(field);
        if (wrapper && wrapper.classList.contains("invalid")) {
          validateField(field);
        }
      });

      field.addEventListener("change", function () {
        var wrapper = getWrapper(field);
        if (wrapper && wrapper.classList.contains("invalid")) {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var firstInvalid = null;

      fields.forEach(function (field) {
        var valid = validateField(field);
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(function () {
          firstInvalid.focus({ preventScroll: true });
        }, 220);
        return;
      }

      var formType = form.getAttribute("data-form");

      if (formType === "ppdb") {
        var nama = form.elements.nama.value.trim();
        var nisn = form.elements.nisn.value.trim();
        var asal = form.elements.asal_sekolah.value.trim();
        var email = form.elements.email.value.trim();
        var program = getSelectedText(form, "program");
        var gelombang = getSelectedText(form, "gelombang");

        window.alert(
          "Pendaftaran simulasi berhasil dikirim!\n\n" +
            "Nama: " + nama + "\n" +
            "NISN: " + nisn + "\n" +
            "Asal sekolah: " + asal + "\n" +
            "Email: " + email + "\n" +
            "Program pilihan: " + program + "\n" +
            "Gelombang: " + gelombang + "\n\n" +
            "Terima kasih. Panitia PPDB SMA Brawijaya akan menghubungi Anda melalui email dalam 2 x 24 jam pada hari kerja.\n\n" +
            "Catatan: formulir ini merupakan simulasi, data tidak dikirim ke server."
        );
      } else if (formType === "contact") {
        var namaKontak = form.elements.nama.value.trim();
        var emailKontak = form.elements.email.value.trim();
        var subjek = getSelectedText(form, "subjek");

        window.alert(
          "Pesan simulasi berhasil dikirim!\n\n" +
            "Terima kasih, " + namaKontak + ". Pesan dengan subjek \"" + subjek + "\" telah kami terima.\n\n" +
            "Tim SMA Brawijaya akan membalas melalui " + emailKontak + " dalam 1 x 24 jam pada hari kerja.\n\n" +
            "Catatan: formulir ini merupakan simulasi, data tidak dikirim ke server."
        );
      } else {
        window.alert("Formulir berhasil dikirim. Terima kasih.");
      }

      form.reset();
      fields.forEach(clearField);
    });

    form.addEventListener("reset", function () {
      window.setTimeout(function () {
        fields.forEach(clearField);
      }, 0);
    });
  });
})();
