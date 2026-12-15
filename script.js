(function () {
  // Clean SVG avatar generator so doctor photos never break on GitHub Pages
  function createDoctorAvatar(initials, bgHex, textHex) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">' +
      '<rect width="80" height="80" rx="40" fill="' + bgHex + '"/>' +
      '<text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" ' +
      'font-family="Poppins, sans-serif" font-size="26" font-weight="600" fill="' + textHex + '">' +
      initials +
      '</text></svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const DOCTORS = [
    {
      id: 'doc-1',
      name: 'Dr. Kasun Perera',
      specialty: 'Cardiologist',
      hospital: 'Asiri Central Hospital',
      city: 'Colombo',
      fee: 'LKR 3,200',
      image: createDoctorAvatar('KP', '#E8F3F0', '#0F766E'),
      slots: ['Today 5:30 PM', 'Tomorrow 9:00 AM']
    },
    {
      id: 'doc-2',
      name: 'Dr. Nimali Wickramasinghe',
      specialty: 'Pediatrician',
      hospital: 'Suwasevana Hospital',
      city: 'Kandy',
      fee: 'LKR 2,500',
      image: createDoctorAvatar('NW', '#E7F2FF', '#0284C7'),
      slots: ['Today 4:15 PM', 'Tomorrow 10:30 AM']
    },
    {
      id: 'doc-3',
      name: 'Dr. Rohan Senanayake',
      specialty: 'General Physician',
      hospital: 'Durdans Hospital',
      city: 'Colombo',
      fee: 'LKR 2,200',
      image: createDoctorAvatar('RS', '#E8F3F0', '#00504A'),
      slots: ['Today 6:00 PM', 'Tomorrow 8:30 AM']
    },
    {
      id: 'doc-4',
      name: 'Dr. Dilani Jayawardena',
      specialty: 'Dermatologist',
      hospital: 'Ruhunu Hospital',
      city: 'Galle',
      fee: 'LKR 2,800',
      image: createDoctorAvatar('DJ', '#E7F2FF', '#004B73'),
      slots: ['Tomorrow 11:00 AM', 'Thu 4:00 PM']
    },
    {
      id: 'doc-5',
      name: 'Dr. Tharindu Fernando',
      specialty: 'ENT',
      hospital: 'Nawaloka Medicare',
      city: 'Negombo',
      fee: 'LKR 2,600',
      image: createDoctorAvatar('TF', '#E8F3F0', '#0F766E'),
      slots: ['Today 7:00 PM', 'Tomorrow 3:30 PM']
    },
    {
      id: 'doc-6',
      name: 'Dr. Kavindi Rajapaksa',
      specialty: 'Dental',
      hospital: 'Lanka Hospitals',
      city: 'Colombo',
      fee: 'LKR 2,400',
      image: createDoctorAvatar('KR', '#E7F2FF', '#0284C7'),
      slots: ['Tomorrow 9:30 AM', 'Thu 2:00 PM']
    }
  ];

  let activeSpecialty = 'All';
  let searchQuery = '';
  let selectedCity = 'All';
  let activeDoctor = null;
  let selectedSlot = '';

  const gridEl = document.getElementById('doctors-grid');
  const emptyEl = document.getElementById('empty-state');
  const countEl = document.getElementById('results-count');
  const searchForm = document.getElementById('search-form');
  const queryInput = document.getElementById('search-query');
  const citySelect = document.getElementById('search-city');
  const pills = document.querySelectorAll('.specialty-pill');
  const resetBtn = document.getElementById('reset-filters-btn');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');

  const modal = document.getElementById('booking-modal');
  const formView = document.getElementById('booking-form-view');
  const confirmView = document.getElementById('confirmation-view');
  const bookingForm = document.getElementById('booking-form');
  const modalDocImg = document.getElementById('modal-doc-img');
  const modalTitle = document.getElementById('modal-title');
  const modalDocMeta = document.getElementById('modal-doc-meta');
  const modalSlots = document.getElementById('modal-slots');
  const modalFee = document.getElementById('modal-fee');

  // Toggle mobile menu
  mobileMenuBtn.addEventListener('click', function () {
    const isHidden = mobileNav.classList.contains('hidden');
    mobileNav.classList.toggle('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', String(isHidden));
  });

  // Render filtered doctors
  function renderDoctors() {
    const filtered = DOCTORS.filter(function (doc) {
      const matchesSpecialty = activeSpecialty === 'All' || doc.specialty === activeSpecialty;
      const matchesCity = selectedCity === 'All' || doc.city === selectedCity;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.hospital.toLowerCase().includes(q);
      return matchesSpecialty && matchesCity && matchesQuery;
    });

    countEl.textContent = 'Showing ' + filtered.length + (filtered.length === 1 ? ' doctor' : ' doctors');

    if (filtered.length === 0) {
      gridEl.innerHTML = '';
      gridEl.setAttribute('hidden', '');
      emptyEl.removeAttribute('hidden');
      return;
    }

    emptyEl.setAttribute('hidden', '');
    gridEl.removeAttribute('hidden');

    gridEl.innerHTML = filtered
      .map(function (doc) {
        const slotsHtml = doc.slots
          .map(function (slot, idx) {
            const toneClass = idx === 0 ? 'teal' : 'blue';
            return (
              '<button type="button" data-open-doc="' +
              doc.id +
              '" data-slot="' +
              slot +
              '" class="slot-chip ' +
              toneClass +
              '">' +
              slot +
              '</button>'
            );
          })
          .join('');

        return (
          '<article class="doctor-card">' +
            '<header class="doc-card-header">' +
              '<img src="' + doc.image + '" alt="' + doc.name + '" class="doc-avatar">' +
              '<div>' +
                '<h3 class="doc-name">' + doc.name + '</h3>' +
                '<p class="doc-specialty">' + doc.specialty + '</p>' +
                '<p class="doc-hospital">' + doc.hospital + ', ' + doc.city + '</p>' +
              '</div>' +
            '</header>' +
            '<div class="doc-meta-block">' +
              '<div class="fee-row">' +
                '<span class="muted-text">Consultation Fee</span>' +
                '<span class="mono-price">' + doc.fee + '</span>' +
              '</div>' +
              '<div class="slots-row">' + slotsHtml + '</div>' +
            '</div>' +
            '<footer>' +
              '<button type="button" data-open-doc="' + doc.id + '" data-slot="' + doc.slots[0] + '" class="btn-primary btn-full">' +
                'Channel Now' +
              '</button>' +
            '</footer>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderModalSlots() {
    if (!activeDoctor) return;
    modalSlots.innerHTML = activeDoctor.slots
      .map(function (slot) {
        const activeClass = slot === selectedSlot ? ' selected' : '';
        return (
          '<button type="button" data-select-slot="' +
          slot +
          '" class="modal-slot-btn' +
          activeClass +
          '">' +
          slot +
          '</button>'
        );
      })
      .join('');
  }

  function openBookingModal(docId, slot) {
    activeDoctor = DOCTORS.find(function (d) {
      return d.id === docId;
    });
    if (!activeDoctor) return;

    selectedSlot = slot || activeDoctor.slots[0];
    modalDocImg.src = activeDoctor.image;
    modalDocImg.alt = activeDoctor.name;
    modalTitle.textContent = activeDoctor.name;
    modalDocMeta.textContent = activeDoctor.specialty + ' · ' + activeDoctor.hospital + ', ' + activeDoctor.city;
    modalFee.textContent = activeDoctor.fee;
    renderModalSlots();

    confirmView.setAttribute('hidden', '');
    formView.removeAttribute('hidden');
    bookingForm.reset();
    modal.showModal();
  }

  // Specialty filter clicks
  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      activeSpecialty = pill.getAttribute('data-specialty');
      pills.forEach(function (p) {
        const isActive = p === pill;
        p.setAttribute('aria-pressed', String(isActive));
        p.classList.toggle('active', isActive);
      });
      renderDoctors();
    });
  });

  // Search form submit & live typing
  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    searchQuery = queryInput.value;
    selectedCity = citySelect.value;
    renderDoctors();
  });

  queryInput.addEventListener('input', function () {
    searchQuery = queryInput.value;
    renderDoctors();
  });

  citySelect.addEventListener('change', function () {
    selectedCity = citySelect.value;
    renderDoctors();
  });

  resetBtn.addEventListener('click', function () {
    activeSpecialty = 'All';
    searchQuery = '';
    selectedCity = 'All';
    queryInput.value = '';
    citySelect.value = 'All';
    pills[0].click();
  });

  // Open booking modal from doctor card or slot chip
  gridEl.addEventListener('click', function (e) {
    const trigger = e.target.closest('[data-open-doc]');
    if (!trigger) return;
    openBookingModal(trigger.getAttribute('data-open-doc'), trigger.getAttribute('data-slot'));
  });

  // Change slot inside modal
  modalSlots.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-select-slot]');
    if (!btn) return;
    selectedSlot = btn.getAttribute('data-select-slot');
    renderModalSlots();
  });

  // Confirm booking
  bookingForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!activeDoctor) return;

    const patientName = document.getElementById('patient-name').value.trim() || 'Patient';
    const refNum = Math.floor(1000 + Math.random() * 9000);

    document.getElementById('confirm-ref-id').textContent = 'SL-' + refNum;
    document.getElementById('confirm-doctor').textContent = activeDoctor.name;
    document.getElementById('confirm-slot').textContent = selectedSlot;
    document.getElementById('confirm-patient').textContent = patientName;

    formView.setAttribute('hidden', '');
    confirmView.removeAttribute('hidden');
  });

  // Close modal handlers
  document.getElementById('modal-close-btn').addEventListener('click', function () { modal.close(); });
  document.getElementById('modal-cancel-btn').addEventListener('click', function () { modal.close(); });
  document.getElementById('confirm-close-x').addEventListener('click', function () { modal.close(); });
  document.getElementById('confirm-done-btn').addEventListener('click', function () { modal.close(); });

  // Close modal when clicking outside backdrop
  modal.addEventListener('click', function (e) {
    if (e.target === modal) modal.close();
  });

  renderDoctors();
})();