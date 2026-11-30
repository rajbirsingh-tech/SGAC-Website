/**
 * Sikhya Gurmat Academy quick registration form — posts to the API worker.
 */

const WORKER_URL = "https://api.sikhya.net/submit";

/** Validation rules */
const PHONE_RE = /^(\+\d{1,2}\s?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;
const EMAIL_RE = /^[^@]+@[^@]+\.[^@]+$/;

const form = document.getElementById("form");
const submitBtn = document.getElementById("submitBtn");
const anotherBtn = document.getElementById("anotherBtn");
const successEl = document.getElementById("success");
const errorEl = document.getElementById("error");
const errorText = document.getElementById("error-text");
const emailInput = document.getElementById("email");
const medicalInput = document.getElementById("medical");
const commentsInput = document.getElementById("comments");
const otherToggle = document.getElementById("learn-other-toggle");
const otherWrap = document.getElementById("learn-other-wrap");
const otherText = document.getElementById("learn-other-text");
const heroEl = document.querySelector(".hero");

const childrenList = document.getElementById("children-list");
const addChildBtn = document.getElementById("addChildBtn");
const parentsList = document.getElementById("parents-list");
const addParentBtn = document.getElementById("addParentBtn");

function setPatternValidity(input, re, message) {
  if (!input) return true;
  const value = input.value.trim();
  if (!value) {
    input.setCustomValidity("");
    return true;
  }
  if (!re.test(value)) {
    input.setCustomValidity(message);
    return false;
  }
  input.setCustomValidity("");
  return true;
}

function updateChildNumbers() {
  const items = childrenList.querySelectorAll(".child-item");
  items.forEach((item, index) => {
    const title = item.querySelector(".repeat-item-title");
    if (title) {
      title.textContent = `Child #${index + 1}`;
    }
  });
}

function updateParentNumbers() {
  const items = parentsList.querySelectorAll(".parent-item");
  items.forEach((item, index) => {
    const title = item.querySelector(".repeat-item-title");
    if (title) {
      title.textContent = `Parent / Guardian #${index + 1}`;
    }
  });
}

function createChildItem(index) {
  const div = document.createElement("div");
  div.className = "repeat-item child-item";
  div.innerHTML = `
    <div class="repeat-item-header">
      <span class="repeat-item-title">Child #${index + 1}</span>
      <button type="button" class="btn-remove remove-child-btn" aria-label="Remove child">
        <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
        Remove
      </button>
    </div>
    <div class="field-grid">
      <label class="field">
        <span class="field-label">Child’s full name <em>*</em></span>
        <span class="input-wrap">
          <svg class="input-icon" aria-hidden="true"><use href="#i-child"></use></svg>
          <input
            type="text"
            class="child-name-input"
            autocomplete="off"
            required
            maxlength="500"
            placeholder="Full Name"
          />
        </span>
      </label>
      <label class="field">
        <span class="field-label">Date of birth <em>*</em></span>
        <span class="input-wrap">
          <svg class="input-icon" aria-hidden="true"><use href="#i-cake"></use></svg>
          <input type="date" class="child-dob-input" required max="2076-01-01" />
        </span>
      </label>
    </div>
  `;
  return div;
}

function createParentItem(index) {
  const div = document.createElement("div");
  div.className = "repeat-item parent-item";
  div.innerHTML = `
    <div class="repeat-item-header">
      <span class="repeat-item-title">Parent / Guardian #${index + 1}</span>
      <button type="button" class="btn-remove remove-parent-btn" aria-label="Remove parent">
        <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
        Remove
      </button>
    </div>
    <div class="field-grid">
      <label class="field">
        <span class="field-label">Parent / guardian name <em>*</em></span>
        <span class="input-wrap">
          <svg class="input-icon" aria-hidden="true"><use href="#i-users"></use></svg>
          <input
            type="text"
            class="parent-name-input"
            autocomplete="name"
            required
            maxlength="500"
            placeholder="Full Name"
          />
        </span>
      </label>
      <label class="field">
        <span class="field-label">Phone <em>*</em></span>
        <span class="input-wrap">
          <svg class="input-icon" aria-hidden="true"><use href="#i-phone"></use></svg>
          <input
            type="tel"
            class="parent-phone-input"
            autocomplete="tel"
            required
            maxlength="40"
            placeholder="416-555-1234"
            pattern="(\\+\\d{1,2}\\s?)?\\(?\\d{3}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{4}"
            title="Enter valid phone number"
            inputmode="tel"
          />
        </span>
      </label>
    </div>
  `;
  return div;
}

addChildBtn?.addEventListener("click", () => {
  const currentCount = childrenList.querySelectorAll(".child-item").length;
  const newChild = createChildItem(currentCount);
  childrenList.appendChild(newChild);
  newChild.querySelector(".child-name-input")?.focus();
});

childrenList?.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".remove-child-btn");
  if (!removeBtn) return;
  const item = removeBtn.closest(".child-item");
  if (item) {
    item.remove();
    updateChildNumbers();
  }
});

addParentBtn?.addEventListener("click", () => {
  const currentCount = parentsList.querySelectorAll(".parent-item").length;
  const newParent = createParentItem(currentCount);
  parentsList.appendChild(newParent);
  const phoneEl = newParent.querySelector(".parent-phone-input");
  phoneEl?.addEventListener("input", () => {
    setPatternValidity(phoneEl, PHONE_RE, "Enter valid phone number");
  });
  newParent.querySelector(".parent-name-input")?.focus();
});

parentsList?.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".remove-parent-btn");
  if (!removeBtn) return;
  const item = removeBtn.closest(".parent-item");
  if (item) {
    item.remove();
    updateParentNumbers();
  }
});

function attachPhoneListeners() {
  document.querySelectorAll(".parent-phone-input").forEach((input) => {
    input.addEventListener("input", () => {
      setPatternValidity(input, PHONE_RE, "Enter valid phone number");
    });
  });
}
attachPhoneListeners();

emailInput?.addEventListener("input", () => {
  setPatternValidity(emailInput, EMAIL_RE, "Enter valid email address");
});

function validateAllPhones() {
  let allOk = true;
  document.querySelectorAll(".parent-phone-input").forEach((input) => {
    const ok = setPatternValidity(input, PHONE_RE, "Enter valid phone number");
    if (!ok) allOk = false;
  });
  const emailOk = setPatternValidity(
    emailInput,
    EMAIL_RE,
    "Enter valid email address",
  );
  return allOk && emailOk;
}

otherToggle?.addEventListener("change", () => {
  otherWrap.hidden = !otherToggle.checked;
  if (!otherToggle.checked) otherText.value = "";
  if (otherToggle.checked) otherText.focus();
});

/**
 * Enter in a text/date/etc. field must not submit the form.
 * Only the submit button (or explicit submit) should.
 * Textareas keep Enter for new lines.
 */
form?.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;

  const el = event.target;
  if (!(el instanceof HTMLElement)) return;

  if (el instanceof HTMLButtonElement) {
    if (el.type === "submit") return;
    if (el.type === "button") {
      event.preventDefault();
      return;
    }
  }

  if (el instanceof HTMLTextAreaElement) return;

  event.preventDefault();
});

function setBusy(busy) {
  submitBtn.disabled = busy;
  submitBtn.innerHTML = busy
    ? "Sending…"
    : `Submit Registration <svg class="icon btn-icon" aria-hidden="true"><use href="#i-arrow"></use></svg>`;
}

function showSuccess() {
  successEl.hidden = false;
  errorEl.hidden = true;
  form.hidden = true;
  if (heroEl) heroEl.hidden = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
  anotherBtn?.focus();
}

function resetRepeats() {
  const firstChild = childrenList?.querySelector(".child-item");
  if (childrenList && firstChild) {
    childrenList.innerHTML = "";
    childrenList.appendChild(firstChild);
    firstChild.querySelectorAll("input").forEach((inp) => (inp.value = ""));
  }
  const firstParent = parentsList?.querySelector(".parent-item");
  if (parentsList && firstParent) {
    parentsList.innerHTML = "";
    parentsList.appendChild(firstParent);
    firstParent.querySelectorAll("input").forEach((inp) => (inp.value = ""));
  }
}

function showFormAgain() {
  successEl.hidden = true;
  errorEl.hidden = true;
  form.hidden = false;
  if (heroEl) heroEl.hidden = false;
  form.reset();
  resetRepeats();
  otherWrap.hidden = true;
  otherToggle.checked = false;
  setBusy(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
  form.querySelector("input, textarea, button")?.focus();
}

anotherBtn?.addEventListener("click", showFormAgain);

function showError(message) {
  errorEl.hidden = false;
  successEl.hidden = true;
  form.hidden = false;
  if (heroEl) heroEl.hidden = false;
  if (errorText) {
    errorText.textContent =
      message || "Please try again in a moment.";
  }
  errorEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hasLearnSelection() {
  const boxes = form.querySelectorAll(
    'input[name="entry.1102492945"]:checked',
  );
  if (boxes.length > 0) return true;
  if (otherToggle.checked && otherText.value.trim()) return true;
  return false;
}

function buildBody() {
  const body = new FormData();

  // 1. Children Details (Names & Dates of Birth) -> entry.2070797751
  const children = [];
  document.querySelectorAll(".child-item").forEach((item) => {
    const nameVal = item.querySelector(".child-name-input")?.value.trim() || "";
    const dobVal = item.querySelector(".child-dob-input")?.value.trim() || "";
    if (nameVal) {
      children.push({ name: nameVal, dob: dobVal });
    }
  });

  if (children.length === 1) {
    const c = children[0];
    body.append(
      "entry.2070797751",
      c.dob ? `${c.name} (DOB: ${c.dob})` : c.name,
    );
  } else if (children.length > 1) {
    const formatted = children
      .map((c, i) => `${i + 1}. ${c.name}${c.dob ? ` (DOB: ${c.dob})` : ""}`)
      .join("\n");
    body.append("entry.2070797751", formatted);
  }

  // 2. Parent / Guardian Details (Name & Phone Number) -> entry.575243580
  const parents = [];
  document.querySelectorAll(".parent-item").forEach((item) => {
    const pName = item.querySelector(".parent-name-input")?.value.trim() || "";
    const pPhone = item.querySelector(".parent-phone-input")?.value.trim() || "";
    if (pName) {
      parents.push({ name: pName, phone: pPhone });
    }
  });

  if (parents.length === 1) {
    const p = parents[0];
    body.append(
      "entry.575243580",
      p.phone ? `${p.name} (Phone: ${p.phone})` : p.name,
    );
  } else if (parents.length > 1) {
    const formatted = parents
      .map((p, i) => `${i + 1}. ${p.name}${p.phone ? ` (Phone: ${p.phone})` : ""}`)
      .join("\n");
    body.append("entry.575243580", formatted);
  }

  // 3. Email -> entry.742721541
  const emailVal = emailInput?.value.trim();
  if (emailVal) body.append("entry.742721541", emailVal);

  // 4. Courses -> entry.1102492945
  form
    .querySelectorAll('input[name="entry.1102492945"]:checked')
    .forEach((el) => body.append("entry.1102492945", el.value));

  if (otherToggle.checked) {
    body.append("entry.1102492945", "__other_option__");
    const t = otherText.value.trim();
    if (t) body.append("entry.1102492945.other_option_response", t);
  }

  // 5. Medical Condition / Allergies -> entry.800582228
  const medicalVal = medicalInput?.value.trim() || "";
  if (medicalVal) {
    body.append("entry.800582228", medicalVal);
  }

  // 6. Comments -> entry.1191681511
  const commentsVal = commentsInput?.value.trim() || "";
  if (commentsVal) {
    body.append("entry.1191681511", commentsVal);
  }

  return body;
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorEl.hidden = true;

  validateAllPhones();

  if (!form.checkValidity()) {
    form.reportValidity();
    const firstInvalid = form.querySelector(":invalid");
    firstInvalid?.focus();
    return;
  }

  if (!hasLearnSelection()) {
    showError("Pick at least one course you want to learn.");
    document
      .getElementById("learn-group")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  if (otherToggle.checked && !otherText.value.trim()) {
    showError("Add a short note for Other, or turn Other off.");
    otherText.focus();
    return;
  }

  const hp = form.elements.namedItem("website");
  if (hp && String(hp.value || "").trim() !== "") {
    showSuccess();
    return;
  }

  const body = buildBody();
  setBusy(true);

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      body,
    });

    let payload = null;
    try {
      payload = await res.json();
    } catch {
      // ignore
    }

    if (res.ok && payload?.ok) {
      form.reset();
      resetRepeats();
      otherWrap.hidden = true;
      showSuccess();
      return;
    }

    showError("Could not save your response. Please try again.");
  } catch {
    showError("Network error. Check your connection and try again.");
  } finally {
    setBusy(false);
  }
});
