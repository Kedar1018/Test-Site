document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // CUSTOM CURSOR
  // ==========================================================================
  const cursor = document.querySelector('.custom-cursor');
  const cursorDot = document.querySelector('.custom-cursor-dot');
  
  // Disable custom cursor on mobile touch devices
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  
  if (isTouchDevice) {
    if (cursor) cursor.style.display = 'none';
    if (cursorDot) cursorDot.style.display = 'none';
    document.body.style.cursor = 'default';
  } else {
    document.addEventListener('mousemove', (e) => {
      // Smooth out the outer circle a bit with requestAnimationFrame (or just standard values)
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
      
      cursorDot.style.left = e.clientX + 'px';
      cursorDot.style.top = e.clientY + 'px';
    });

    // Cursor hover animations
    const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .service-card, .portfolio-card, .btn-icon');
    
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hovered');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovered');
      });
    });

    // Observe newly created items (e.g., in the dashboard table)
    const observeHovers = (container) => {
      container.querySelectorAll('button, select, a, .btn-icon').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
      });
    };
    window.observeHovers = observeHovers;
  }

  // ==========================================================================
  // HEADER SCROLL & MOBILE NAV
  // ==========================================================================
  const header = document.querySelector('.main-header');
  const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Toggle mobile drawer
  mobileNavToggle.addEventListener('click', () => {
    mobileNavToggle.classList.toggle('open');
    navMenu.classList.toggle('open');
  });

  // Close mobile drawer on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileNavToggle.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });

  // ==========================================================================
  // INTERSECTION OBSERVER FOR ACTIVE NAV & SCROLL REVEAL
  // ==========================================================================
  const sections = document.querySelectorAll('section');
  
  // Active Navigation Sync
  const navObserverOptions = {
    root: null,
    threshold: 0.3,
    rootMargin: "-80px 0px 0px 0px" // Offset header height
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, navObserverOptions);

  sections.forEach(section => {
    navObserver.observe(section);
  });

  // Scroll Reveal Animations
  const revealObserverOptions = {
    root: null,
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target); // Animates once
      }
    });
  }, revealObserverOptions);

  const revealElements = document.querySelectorAll('.scroll-reveal');
  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // ==========================================================================
  // SERVICE SELECT LINK SYNC
  // ==========================================================================
  const serviceTriggers = document.querySelectorAll('.book-service-trigger');
  const serviceSelect = document.getElementById('service');

  serviceTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      const selectedService = trigger.getAttribute('data-service');
      if (serviceSelect && selectedService) {
        serviceSelect.value = selectedService;
      }
    });
  });

  // ==========================================================================
  // API INTEGRATION & BOOKINGS LOGIC
  // ==========================================================================
  const appointmentForm = document.getElementById('appointmentForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  const dashboardSection = document.getElementById('dashboard');
  const dashboardToggle = document.querySelector('.dashboard-toggle');
  const dashboardClose = document.querySelector('.dashboard-close');
  
  // Cache booking list locally
  let bookingsData = [];

  // API base URI (falls back to localhost:5001 if opened directly via double-clicking index.html)
  const API_URL = window.location.protocol === 'file:' ? 'http://localhost:5001' : '';

  // 1. Submit Appointment Form
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Reset status message
      formStatus.className = 'form-status';
      formStatus.style.display = 'none';
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;

      // Extract form fields
      const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        service: document.getElementById('service').value,
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        notes: document.getElementById('notes').value
      };

      try {
        const response = await fetch(`${API_URL}/api/bookings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (response.ok) {
          formStatus.textContent = `Success! Your booking for ${result.data.service} is submitted. Ref ID: ${result.data._id}`;
          formStatus.classList.add('success');
          appointmentForm.reset();
          
          // Refresh list if dashboard is active
          if (!dashboardSection.classList.contains('hidden')) {
            fetchBookings();
          }
        } else {
          formStatus.textContent = result.message || 'Something went wrong. Please check inputs.';
          formStatus.classList.add('error');
        }
      } catch (err) {
        console.error('Submit booking failed:', err);
        formStatus.textContent = 'Network error: Server appears offline. Please try again later.';
        formStatus.classList.add('error');
      } finally {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        
        // Scroll status message into view
        formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // Set min date input to today
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
  }

  // ==========================================================================
  // ADMIN DASHBOARD FUNCTIONALITIES
  // ==========================================================================
  
  // Toggle Dashboard open/close
  dashboardToggle.addEventListener('click', (e) => {
    e.preventDefault();
    dashboardSection.classList.remove('hidden');
    fetchBookings();
    
    // Smooth scroll to dashboard
    setTimeout(() => {
      dashboardSection.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  });

  dashboardClose.addEventListener('click', () => {
    dashboardSection.classList.add('hidden');
    // Scroll back to home or top
    document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
  });

  // Fetch Bookings list from backend
  async function fetchBookings() {
    const tableBody = document.getElementById('bookingsTableBody');
    tableBody.innerHTML = '<tr><td colspan="5" class="table-empty"><i class="fa-solid fa-circle-notch fa-spin"></i> Fetching records from database...</td></tr>';
    
    try {
      const response = await fetch(`${API_URL}/api/bookings`);
      const result = await response.json();
      
      if (response.ok && result.success) {
        bookingsData = result.data;
        updateDatabaseStatus(result.db);
        renderBookings(bookingsData);
        updateDashboardStats(bookingsData);
      } else {
        tableBody.innerHTML = `<tr><td colspan="5" class="table-empty text-danger">Failed to fetch database data: ${result.message}</td></tr>`;
      }
    } catch (err) {
      console.error('Fetch bookings failed:', err);
      tableBody.innerHTML = '<tr><td colspan="5" class="table-empty text-danger">Database server offline. Start server.js locally.</td></tr>';
      updateDatabaseStatus('offline');
    }
  }

  // Update DB indicator
  function updateDatabaseStatus(status) {
    const indicator = document.getElementById('statDb');
    if (!indicator) return;

    if (status === 'mongodb') {
      indicator.textContent = 'MongoDB Atlas';
      indicator.className = 'text-success';
    } else if (status === 'memory') {
      indicator.textContent = 'Local Memory (Fallback)';
      indicator.className = 'text-warning';
    } else {
      indicator.textContent = 'Offline';
      indicator.className = 'text-danger';
    }
  }

  // Calculate stats values
  function updateDashboardStats(bookings) {
    document.getElementById('statTotal').textContent = bookings.length;
    
    const confirmed = bookings.filter(b => b.status === 'Confirmed').length;
    document.getElementById('statConfirmed').textContent = confirmed;
    
    const pending = bookings.filter(b => b.status === 'Pending').length;
    document.getElementById('statPending').textContent = pending;
  }

  // Renders bookings table HTML
  function renderBookings(bookings) {
    const tableBody = document.getElementById('bookingsTableBody');
    
    if (bookings.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="table-empty"><i class="fa-solid fa-calendar-xmark"></i> No appointments found matching your filters.</td></tr>';
      return;
    }

    tableBody.innerHTML = '';

    bookings.forEach(booking => {
      const row = document.createElement('tr');
      
      const dateFormatted = new Date(booking.date).toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });

      row.innerHTML = `
        <td>
          <span class="client-name">${escapeHTML(booking.name)}</span>
          <span class="client-contact"><i class="fa-solid fa-envelope"></i> ${escapeHTML(booking.email)} | <i class="fa-solid fa-phone"></i> ${escapeHTML(booking.phone)}</span>
        </td>
        <td>
          <span class="service-name"><i class="fa-solid fa-wand-magic-sparkles text-primary"></i> ${escapeHTML(booking.service)}</span>
        </td>
        <td>
          <div><strong>${dateFormatted}</strong></div>
          <div class="client-contact"><i class="fa-solid fa-clock"></i> ${escapeHTML(booking.time)}</div>
        </td>
        <td>
          <span class="status-badge ${booking.status.toLowerCase()}">${booking.status}</span>
        </td>
        <td>
          <div class="action-buttons">
            ${booking.status === 'Pending' ? `
              <button class="btn-icon btn-confirm" onclick="updateBookingStatus('${booking._id}', 'Confirmed')" title="Confirm Booking">
                <i class="fa-solid fa-check"></i>
              </button>
            ` : ''}
            ${booking.status !== 'Cancelled' ? `
              <button class="btn-icon btn-cancel" onclick="updateBookingStatus('${booking._id}', 'Cancelled')" title="Cancel Booking">
                <i class="fa-solid fa-ban"></i>
              </button>
            ` : ''}
            <button class="btn-icon btn-danger" onclick="deleteBooking('${booking._id}')" title="Delete record permanently" style="color: #ef4444;">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      `;
      
      // If notes exist, add a collapsible / helper block under client details
      if (booking.notes && booking.notes.trim() !== '') {
        const notesCell = row.querySelector('td:first-child');
        const notesDiv = document.createElement('div');
        notesDiv.className = 'booking-notes-tip';
        notesDiv.innerHTML = `<i class="fa-solid fa-comment"></i> "<em>${escapeHTML(booking.notes)}</em>"`;
        notesCell.appendChild(notesDiv);
      }

      tableBody.appendChild(row);
    });

    // Setup hover triggers on custom cursor
    if (window.observeHovers) {
      window.observeHovers(tableBody);
    }
  }

  // Escaping user values to prevent script injections
  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  // 2. Change status api patch
  async function updateBookingStatus(id, newStatus) {
    try {
      const response = await fetch(`${API_URL}/api/bookings/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        fetchBookings(); // Refresh UI
      } else {
        alert('Failed to update booking status: ' + result.message);
      }
    } catch (err) {
      console.error('Status update failed:', err);
      alert('Error updating status. Backend server is unresponsive.');
    }
  }
  // Expose status update globally for inline html onclick triggers
  window.updateBookingStatus = updateBookingStatus;

  // 3. Delete booking api request
  async function deleteBooking(id) {
    if (!confirm('Are you sure you want to permanently delete this booking record? This cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/bookings/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (response.ok && result.success) {
        fetchBookings(); // Refresh UI
      } else {
        alert('Failed to delete booking: ' + result.message);
      }
    } catch (err) {
      console.error('Delete booking failed:', err);
      alert('Error deleting booking. Backend server is unresponsive.');
    }
  }
  // Expose delete globally
  window.deleteBooking = deleteBooking;

  // 4. Search and Status Filtering
  const dbSearch = document.getElementById('dbSearch');
  const dbStatusFilter = document.getElementById('dbStatusFilter');

  function applyFilters() {
    let filtered = [...bookingsData];
    
    // Status Filter
    const selectedStatus = dbStatusFilter.value;
    if (selectedStatus !== 'All') {
      filtered = filtered.filter(b => b.status === selectedStatus);
    }

    // Search query filter
    const query = dbSearch.value.toLowerCase().trim();
    if (query !== '') {
      filtered = filtered.filter(b => 
        b.name.toLowerCase().includes(query) || 
        b.phone.toLowerCase().includes(query) ||
        b.email.toLowerCase().includes(query) ||
        b.service.toLowerCase().includes(query)
      );
    }

    renderBookings(filtered);
  }

  if (dbSearch) dbSearch.addEventListener('input', applyFilters);
  if (dbStatusFilter) dbStatusFilter.addEventListener('change', applyFilters);
});
