const storageKey = "contactHubContacts";
const avatarColors = [
  "#3b82f6",
  "#6366f1",
  "#ef4444",
  "#10b981",
  "#f97316",
  "#ec4899",
  "#eab308",
  "#8b5cf6",
];

const addContactBtn = document.getElementById("addContactBtn");
const saveContactBtn = document.getElementById("saveContactBtn");
const updateContactBtn = document.getElementById("updateContactBtn");
const modalTitle = document.getElementById("addContactModalLabel");
const modalElement = document.getElementById("addContactModal");
const contactForm = document.getElementById("contactForm");

const fullNameInput = document.getElementById("fullName");
const phoneNumberInput = document.getElementById("phoneNumber");
const emailAddressInput = document.getElementById("emailAddress");
const addressInput = document.getElementById("address");
const groupInput = document.getElementById("group");
const notesInput = document.getElementById("notes");
const isFavoriteInput = document.getElementById("isFavorite");
const isEmergencyInput = document.getElementById("isEmergency");
const photoInput = document.getElementById("photoInput");
const photoPreview = document.querySelector(".contact-photo-preview");
const searchInput = document.getElementById("searchInput");

const rowData = document.getElementById("rowData");
const favoritesList = document.getElementById("favoritesList");
const emergencyList = document.getElementById("emergencyList");
const totalContacts = document.getElementById("totalContacts");
const favoritesCount = document.getElementById("favoritesCount");
const emergencyCount = document.getElementById("emergencyCount");
const contactsCount = document.getElementById("contactsCount");

const contactModal = bootstrap.Modal.getOrCreateInstance(modalElement);

let contactsList = loadContacts();
let editingId = null;
let currentPhoto = "";

function loadContacts() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveContacts() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(contactsList));
  } catch (error) {
    Swal.fire({
      icon: "error",
      title: "Storage is full",
      text: "Could not save your data. Try removing some photos.",
    });
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function getInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
}

function getRandomColor() {
  return avatarColors[Math.floor(Math.random() * avatarColors.length)];
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function showToast(icon, title) {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: icon,
    title: title,
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true,
  });
}

function resizeImage(file, maxSize, callback) {
  const reader = new FileReader();
  reader.onload = function (event) {
    const img = new Image();
    img.onload = function () {
      const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      callback(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = function () {
      callback("");
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function getAvatarHtml(contact) {
  return contact.photo
    ? `<img src="${contact.photo}" alt="${escapeHtml(contact.name)}" />`
    : escapeHtml(getInitials(contact.name));
}

function displayContacts() {
  const term = searchInput.value.trim().toLowerCase();

  const filtered = contactsList.filter(function (contact) {
    return (
      contact.name.toLowerCase().includes(term) ||
      contact.phone.includes(term) ||
      contact.email.toLowerCase().includes(term)
    );
  });

  if (filtered.length === 0) {
    const message =
      contactsList.length === 0
        ? "No contacts yet. Click “Add Contact” to create your first one."
        : "No contacts found";
    rowData.innerHTML = `
      <div class="col-12 no-results">
        <p class="alert alert-danger text-center mb-0">${message}</p>
      </div>`;
    return;
  }

  let cartona = "";
  for (let i = 0; i < filtered.length; i++) {
    const contact = filtered[i];
    const avatarClasses =
      "contact-avatar" +
      (contact.isFavorite ? " favorite" : "") +
      (contact.isEmergency ? " emergency" : "");

    cartona += `
    <div class="col-md-6">
      <div class="contact-card">
        <div class="contact-header">
          <div class="${avatarClasses}" style="background-color:${contact.color}">
            ${getAvatarHtml(contact)}
          </div>
          <div class="contact-info">
            <h4>${escapeHtml(contact.name)}</h4>
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${escapeHtml(contact.phone)}</span>
            </div>
          </div>
        </div>
        <div class="contact-details">
          ${
            contact.email
              ? `<div class="contact-detail email">
                  <i class="fas fa-envelope"></i>
                  <span>${escapeHtml(contact.email)}</span>
                </div>`
              : ""
          }
          ${
            contact.address
              ? `<div class="contact-detail address">
                  <i class="fas fa-map-marker-alt"></i>
                  <span>${escapeHtml(contact.address)}</span>
                </div>`
              : ""
          }
        </div>
        <div class="contact-tags">
          <span class="tag ${contact.group}">${capitalize(contact.group)}</span>
          ${
            contact.isEmergency
              ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>`
              : ""
          }
        </div>
        <div class="contact-actions">
          <div class="actions-group">
          <a href="tel:${escapeHtml(contact.phone)}" class="contact-action call" title="Call">
            <i class="fas fa-phone"></i>
          </a>
          ${
            contact.email
              ? `<a href="mailto:${escapeHtml(contact.email)}" class="contact-action email" title="Email">
                  <i class="fas fa-envelope"></i>
                </a>`
              : `<button class="contact-action email" title="Email" onclick="noEmailAlert()">
                  <i class="fas fa-envelope"></i>
                </button>`
          }
          </div>
          <div class="actions-group">
          <button class="contact-action favorite ${contact.isFavorite ? "active" : ""}"
            title="Favorite" onclick="toggleFavorite('${contact.id}')">
            <i class="${contact.isFavorite ? "fas" : "far"} fa-star"></i>
          </button>
          <button class="contact-action emergency ${contact.isEmergency ? "active" : ""}"
            title="Emergency" onclick="toggleEmergency('${contact.id}')">
            <i class="fas fa-heart-pulse"></i>
          </button>
          <button class="contact-action" title="Edit" onclick="openEditModal('${contact.id}')">
            <i class="fas fa-edit"></i>
          </button>
          <button class="contact-action delete" title="Delete" onclick="deleteContact('${contact.id}')">
            <i class="fas fa-trash"></i>
          </button>
          </div>
        </div>
      </div>
    </div>`;
  }
  rowData.innerHTML = cartona;
}

function sidebarCardHtml(contact, callClass) {
  return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar" style="background-color:${contact.color}">
        ${getAvatarHtml(contact)}
      </div>
      <div class="sidebar-contact-info">
        <h5>${escapeHtml(contact.name)}</h5>
        <p>${escapeHtml(contact.phone)}</p>
      </div>
      <a href="tel:${escapeHtml(contact.phone)}" class="sidebar-call-btn ${callClass}" title="Call">
        <i class="fas fa-phone"></i>
      </a>
    </div>`;
}

function displaySidebar() {
  const favorites = contactsList.filter((contact) => contact.isFavorite);
  const emergencies = contactsList.filter((contact) => contact.isEmergency);

  favoritesList.innerHTML = favorites.length
    ? favorites
        .map((contact) => sidebarCardHtml(contact, "favorites-call"))
        .join("")
    : `<p class="empty-state">No favorites yet</p>`;

  emergencyList.innerHTML = emergencies.length
    ? emergencies
        .map((contact) => sidebarCardHtml(contact, "emergency-call"))
        .join("")
    : `<p class="empty-state">No emergency contacts yet</p>`;
}

function updateStats() {
  totalContacts.textContent = contactsList.length;
  contactsCount.textContent = contactsList.length;
  favoritesCount.textContent = contactsList.filter((c) => c.isFavorite).length;
  emergencyCount.textContent = contactsList.filter((c) => c.isEmergency).length;
}

function refreshUi() {
  displayContacts();
  displaySidebar();
  updateStats();
}

const nameRegex = /^[\p{L}][\p{L}\s.'-]{1,49}$/u;
const phoneRegex = /^01[0125][0-9]{8}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

function setError(input, message) {
  const errorBox = document.getElementById(input.id + "Error");
  if (message) {
    input.classList.add("is-invalid");
    if (errorBox) errorBox.textContent = message;
  } else {
    input.classList.remove("is-invalid");
    if (errorBox) errorBox.textContent = "";
  }
  return !message;
}

function validateName() {
  const value = fullNameInput.value.trim();
  if (!value) return setError(fullNameInput, "Full name is required");
  if (!nameRegex.test(value))
    return setError(
      fullNameInput,
      "Name must be 2-50 letters (no numbers or symbols)",
    );
  return setError(fullNameInput, "");
}

function validatePhone() {
  const value = phoneNumberInput.value.trim();
  if (!value) return setError(phoneNumberInput, "Phone number is required");
  if (!phoneRegex.test(value))
    return setError(
      phoneNumberInput,
      "Enter a valid Egyptian number, e.g. 01012345678",
    );
  const duplicated = contactsList.some(
    (contact) => contact.phone === value && contact.id !== editingId,
  );
  if (duplicated)
    return setError(phoneNumberInput, "This phone number already exists");
  return setError(phoneNumberInput, "");
}

function validateEmail() {
  const value = emailAddressInput.value.trim();
  if (value && !emailRegex.test(value))
    return setError(
      emailAddressInput,
      "Enter a valid email, e.g. name@example.com",
    );
  return setError(emailAddressInput, "");
}

function validateAddress() {
  const value = addressInput.value.trim();
  if (value.length > 100)
    return setError(addressInput, "Address must be 100 characters or less");
  return setError(addressInput, "");
}

function validateForm() {
  const results = [
    validateName(),
    validatePhone(),
    validateEmail(),
    validateAddress(),
  ];
  return results.every(Boolean);
}

fullNameInput.addEventListener("input", validateName);
phoneNumberInput.addEventListener("input", validatePhone);
emailAddressInput.addEventListener("input", validateEmail);
addressInput.addEventListener("input", validateAddress);

function clearErrors() {
  [fullNameInput, phoneNumberInput, emailAddressInput, addressInput].forEach(
    (input) => setError(input, ""),
  );
}

function setPhotoPreview(photo) {
  photoPreview.innerHTML = photo
    ? `<img src="${photo}" alt="Contact photo" />`
    : `<i class="fas fa-user"></i>`;
}

function resetForm() {
  contactForm.reset();
  clearErrors();
  currentPhoto = "";
  photoInput.value = "";
  setPhotoPreview("");
}

function getFormData() {
  return {
    name: fullNameInput.value.trim().replace(/\s+/g, " "),
    phone: phoneNumberInput.value.trim(),
    email: emailAddressInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value || "other",
    notes: notesInput.value.trim(),
    isFavorite: isFavoriteInput.checked,
    isEmergency: isEmergencyInput.checked,
    photo: currentPhoto,
  };
}

photoInput.addEventListener("change", function () {
  const file = photoInput.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    showToast("error", "Please choose an image file");
    photoInput.value = "";
    return;
  }
  resizeImage(file, 200, function (dataUrl) {
    currentPhoto = dataUrl;
    setPhotoPreview(dataUrl);
  });
});

addContactBtn.addEventListener("click", function () {
  editingId = null;
  resetForm();
  modalTitle.textContent = "Add New Contact";
  saveContactBtn.classList.remove("d-none");
  updateContactBtn.classList.add("d-none");
  contactModal.show();
});

saveContactBtn.addEventListener("click", function () {
  if (!validateForm()) return;

  const contact = getFormData();
  contact.id = Date.now().toString();
  contact.color = getRandomColor();
  contactsList.push(contact);

  saveContacts();
  refreshUi();
  contactModal.hide();

  Swal.fire({
    icon: "success",
    title: "Contact added!",
    text: `${contact.name} was added successfully`,
    timer: 1800,
    showConfirmButton: false,
  });
});

function openEditModal(id) {
  const contact = contactsList.find((item) => item.id === id);
  if (!contact) return;

  editingId = id;
  resetForm();

  fullNameInput.value = contact.name;
  phoneNumberInput.value = contact.phone;
  emailAddressInput.value = contact.email;
  addressInput.value = contact.address;
  groupInput.value = contact.group;
  notesInput.value = contact.notes;
  isFavoriteInput.checked = contact.isFavorite;
  isEmergencyInput.checked = contact.isEmergency;
  currentPhoto = contact.photo || "";
  setPhotoPreview(currentPhoto);

  modalTitle.textContent = "Edit Contact";
  saveContactBtn.classList.add("d-none");
  updateContactBtn.classList.remove("d-none");
  contactModal.show();
}

updateContactBtn.addEventListener("click", function () {
  if (!validateForm()) return;

  const index = contactsList.findIndex((item) => item.id === editingId);
  if (index === -1) return;

  const old = contactsList[index];
  const updated = getFormData();
  contactsList[index] = { ...old, ...updated };

  saveContacts();
  refreshUi();
  contactModal.hide();

  Swal.fire({
    icon: "success",
    title: "Contact updated!",
    text: `${updated.name} was updated successfully`,
    timer: 1800,
    showConfirmButton: false,
  });
});

function deleteContact(id) {
  const contact = contactsList.find((item) => item.id === id);
  if (!contact) return;

  Swal.fire({
    title: "Are you sure?",
    text: `Do you really want to delete ${contact.name}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#718096",
    confirmButtonText: "Yes, delete it",
  }).then(function (result) {
    if (!result.isConfirmed) return;
    contactsList = contactsList.filter((item) => item.id !== id);
    saveContacts();
    refreshUi();
    Swal.fire({
      icon: "success",
      title: "Deleted!",
      text: "The contact has been deleted.",
      timer: 1500,
      showConfirmButton: false,
    });
  });
}

function toggleFavorite(id) {
  const contact = contactsList.find((item) => item.id === id);
  if (!contact) return;
  contact.isFavorite = !contact.isFavorite;
  saveContacts();
  refreshUi();
  showToast(
    "success",
    contact.isFavorite ? "Added to favorites" : "Removed from favorites",
  );
}

function toggleEmergency(id) {
  const contact = contactsList.find((item) => item.id === id);
  if (!contact) return;
  contact.isEmergency = !contact.isEmergency;
  saveContacts();
  refreshUi();
  showToast(
    "success",
    contact.isEmergency
      ? "Added to emergency contacts"
      : "Removed from emergency contacts",
  );
}

function noEmailAlert() {
  Swal.fire({
    icon: "info",
    title: "No email",
    text: "This contact doesn't have an email address. Edit the contact to add one.",
  });
}

searchInput.addEventListener("input", displayContacts);

const profileKey = "contactHubProfilePhoto";
const profileInput = document.getElementById("profileInput");
const profileImg = document.getElementById("profileImg");

try {
  const savedProfile = localStorage.getItem(profileKey);
  if (savedProfile) profileImg.src = savedProfile;
} catch (error) {}

profileInput.addEventListener("change", function () {
  const file = profileInput.files[0];
  if (!file || !file.type.startsWith("image/")) return;
  resizeImage(file, 300, function (dataUrl) {
    if (!dataUrl) return;
    profileImg.src = dataUrl;
    try {
      localStorage.setItem(profileKey, dataUrl);
    } catch (error) {}
    showToast("success", "Profile photo updated");
  });
});

refreshUi();