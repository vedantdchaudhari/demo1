"use strict";

(() => {
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  /* ========================================================================
     1. Toast Notification Helper
     ======================================================================== */
  const toastEl = document.getElementById("toast");
  const toastMessageEl = document.getElementById("toast-message");
  let toastTimer = null;

  function showToast(message, duration = 3400) {
    if (!toastEl || !toastMessageEl) return;
    toastMessageEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, duration);
  }

  /* ========================================================================
     2. Light / Dark Theme Toggle
     ======================================================================== */
  const THEME_STORAGE_KEY = "vedant-portfolio-theme";

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(savedTheme === "light" ? "light" : "dark");

  themeToggleBtn?.addEventListener("click", () => {
    const current = htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
    showToast(`Switched to ${next} mode`);
  });

  /* ========================================================================
     3. Mobile Hamburger Menu
     ======================================================================== */
  function setMenuOpen(isOpen) {
    if (!hamburgerBtn || !navMenu) return;
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    hamburgerBtn.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
    navMenu.classList.toggle("open", isOpen);
  }

  hamburgerBtn?.addEventListener("click", () => {
    const isExpanded = hamburgerBtn.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isExpanded);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(false);
      closeModal();
    }
  });

  /* ========================================================================
     4. Scroll Reveal & Active Nav Section Highlighting (Intersection Observer)
     ======================================================================== */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    const sections = document.querySelectorAll("main section[id]");
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", matches);
          });
        });
      },
      { threshold: 0.35 }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ========================================================================
     5. Hero Interactive Code Card
     ======================================================================== */
  const codeTabs = document.querySelectorAll(".code-tab");
  const codeJson = document.getElementById("code-json");
  const codePython = document.getElementById("code-python");
  const copyProfileBtn = document.getElementById("copy-profile-btn");
  const runSnippetBtn = document.getElementById("run-snippet-btn");
  const terminalOutput = document.getElementById("terminal-output");

  let activeLang = "json";

  codeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const lang = tab.dataset.lang;
      if (!lang) return;
      activeLang = lang;

      codeTabs.forEach((t) => {
        const isActive = t.dataset.lang === lang;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });

      if (codeJson && codePython) {
        codeJson.hidden = lang !== "json";
        codePython.hidden = lang !== "python";
      }
    });
  });

  copyProfileBtn?.addEventListener("click", async () => {
    const activeBlock = activeLang === "json" ? codeJson : codePython;
    const text = activeBlock?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied ${activeLang === "json" ? "profile.json" : "student.py"} to clipboard!`);
    } catch {
      showToast("Clipboard unavailable — select and copy manually.");
    }
  });

  const terminalResponses = [
    "status --check -> Open to Hackathons & Collabs",
    "whoami -> Vedant Chaudhari | 1st Year CSE",
    "college -> DY Patil College of Engineering and Innovation",
    "coursework -> C, Python, DSA, Discrete Math",
  ];
  let terminalIdx = 0;

  runSnippetBtn?.addEventListener("click", () => {
    terminalIdx = (terminalIdx + 1) % terminalResponses.length;
    if (terminalOutput) {
      terminalOutput.textContent = terminalResponses[terminalIdx];
    }
  });

  /* ========================================================================
     6. Project Category Filtering
     ======================================================================== */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const matches = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ========================================================================
     7. Interactive Project Demo Modal
     ======================================================================== */
  const demoModal = document.getElementById("demo-modal");
  const modalTag = document.getElementById("modal-tag");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalDismissBtn = document.getElementById("modal-dismiss-btn");

  let sortValues = [45, 82, 28, 96, 60, 35, 74, 52];
  let isSorting = false;

  function renderBars(container) {
    if (!container) return;
    container.innerHTML = sortValues
      .map((val) => `<div class="demo-bar" style="height: ${val}%;" title="${val}"></div>`)
      .join("");
  }

  function openDemoModal(projectKey) {
    if (!demoModal || !modalTitle || !modalBody || !modalTag) return;

    if (projectKey === "cli-tracker") {
      modalTag.textContent = "// python_cli_preview";
      modalTitle.textContent = "CLI Task Manager & Expense Tracker";
      modalBody.innerHTML = `
        <pre class="demo-terminal" id="cli-preview-log">$ python tracker.py list
[1] Finish Discrete Math assignment   (Priority: HIGH)
[2] Practice 5 LeetCode array problems (Priority: MED)
[3] Expense: Campus Canteen - INR 80   (Category: Food)
--------------------------------------------------------
Total Today: INR 80 | Pending Tasks: 2</pre>
        <div class="demo-controls">
          <button type="button" class="btn btn-sm btn-primary" id="cli-add-sample">+ Simulate Task</button>
        </div>
      `;

      const addBtn = document.getElementById("cli-add-sample");
      const logEl = document.getElementById("cli-preview-log");
      addBtn?.addEventListener("click", () => {
        if (logEl) {
          logEl.textContent += `\n+ Added: "Review C Pointers notes" (Saved to tasks.json)`;
        }
      });
    } else if (projectKey === "sorting-visualizer") {
      modalTag.textContent = "// interactive_dsa_preview";
      modalTitle.textContent = "Sorting Algorithm Visualizer (Mini Demo)";
      modalBody.innerHTML = `
        <div class="demo-bars" id="demo-bars-container"></div>
        <div class="demo-controls">
          <button type="button" class="btn btn-sm btn-primary" id="demo-sort-btn">Run Bubble Sort</button>
          <button type="button" class="btn btn-sm btn-outline" id="demo-shuffle-btn">Shuffle Bars</button>
        </div>
      `;

      const barsContainer = document.getElementById("demo-bars-container");
      const sortBtn = document.getElementById("demo-sort-btn");
      const shuffleBtn = document.getElementById("demo-shuffle-btn");
      renderBars(barsContainer);

      shuffleBtn?.addEventListener("click", () => {
        if (isSorting) return;
        sortValues = sortValues.map(() => Math.floor(Math.random() * 75) + 20);
        renderBars(barsContainer);
      });

      sortBtn?.addEventListener("click", async () => {
        if (isSorting) return;
        isSorting = true;
        for (let i = 0; i < sortValues.length; i++) {
          for (let j = 0; j < sortValues.length - i - 1; j++) {
            if (sortValues[j] > sortValues[j + 1]) {
              const tmp = sortValues[j];
              sortValues[j] = sortValues[j + 1];
              sortValues[j + 1] = tmp;
              renderBars(barsContainer);
              await new Promise((r) => setTimeout(r, 120));
            }
          }
        }
        isSorting = false;
      });
    } else {
      modalTag.textContent = "// web_engine_preview";
      modalTitle.textContent = "Personal Portfolio & Blog Engine";
      modalBody.innerHTML = `
        <pre class="demo-terminal">post:
  title: "What I Learned in Week 1 of C Programming"
  tags: ["C", "Memory", "1stYearCSE"]
  college: "DY Patil College of Engineering and Innovation"
  status: "Published (Static Build: 14ms)"</pre>
      `;
    }

    demoModal.hidden = false;
    modalCloseBtn?.focus();
  }

  function closeModal() {
    if (!demoModal || demoModal.hidden) return;
    demoModal.hidden = true;
    isSorting = false;
  }

  document.querySelectorAll(".project-demo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openDemoModal(btn.dataset.project);
    });
  });

  modalCloseBtn?.addEventListener("click", closeModal);
  modalDismissBtn?.addEventListener("click", closeModal);
  demoModal?.addEventListener("click", (event) => {
    if (event.target === demoModal) closeModal();
  });

  /* ========================================================================
     8. Placeholder Links & Copy Email
     ======================================================================== */
  document.querySelectorAll("[data-placeholder-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href") || "";
      if (href.includes("[")) {
        event.preventDefault();
        const label = link.getAttribute("data-placeholder-link") || "link";
        showToast(`Placeholder ${label} — update [Brackets] in index.html.`);
      }
    });
  });

  const copyEmailBtn = document.getElementById("copy-email-btn");
  const contactEmailText = document.getElementById("contact-email-text");

  copyEmailBtn?.addEventListener("click", async () => {
    const email = contactEmailText?.textContent?.trim() || "";
    try {
      await navigator.clipboard.writeText(email);
      showToast("Email copied to clipboard!");
    } catch {
      showToast("Could not access clipboard.");
    }
  });

  /* ========================================================================
     9. Contact Form Validation & Toast Feedback
     ======================================================================== */
  const contactForm = document.getElementById("contact-form");
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");

  const errorName = document.getElementById("error-name");
  const errorEmail = document.getElementById("error-email");
  const errorMessage = document.getElementById("error-message");

  function setFieldError(input, errorEl, msg) {
    if (!input || !errorEl) return;
    errorEl.textContent = msg;
    input.classList.toggle("invalid", Boolean(msg));
  }

  [
    [nameInput, errorName],
    [emailInput, errorEmail],
    [messageInput, errorMessage],
  ].forEach(([input, errorEl]) => {
    input?.addEventListener("input", () => setFieldError(input, errorEl, ""));
  });

  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameVal = nameInput?.value.trim() || "";
    const emailVal = emailInput?.value.trim() || "";
    const msgVal = messageInput?.value.trim() || "";

    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (nameVal.length < 2) {
      setFieldError(nameInput, errorName, "Please enter at least 2 characters.");
      isValid = false;
    }

    if (!emailRegex.test(emailVal)) {
      setFieldError(emailInput, errorEmail, "Please enter a valid email address.");
      isValid = false;
    }

    if (msgVal.length < 10) {
      setFieldError(messageInput, errorMessage, "Message should be at least 10 characters.");
      isValid = false;
    }

    if (!isValid) return;

    contactForm.reset();
    showToast(`Thanks, ${nameVal}! Your message has been sent.`);
  });
})();
