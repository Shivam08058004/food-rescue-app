// Global variables
window.foodSubmissions = JSON.parse(localStorage.getItem('foodSubmissions')) || [];
let isAdminLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
const ADMIN_PASSWORD = 'foodrescue123';

// Data from application requirements
const eventTypes = ["Wedding", "Corporate Event", "Party", "Conference", "Birthday Celebration", "Religious Gathering", "Community Event", "Other"];
const foodTypes = ["Cooked Meals", "Bakery Items", "Fruits & Vegetables", "Packaged Food", "Dairy Products", "Beverages", "Mixed Items"];
const quantities = ["10-25 people", "25-50 people", "50-100 people", "100-200 people", "200+ people"];
const pickupTimes = ["Within 2 hours", "Within 4 hours", "Same day evening", "Next day morning"];
const statuses = ["Pending", "Contacted", "Scheduled", "Completed", "Cancelled"];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Make all necessary functions global
    window.showPage = showPage;
    window.resetForm = resetForm;
    window.logout = logout;
    window.updateStatus = updateStatus;
    window.viewSubmissionDetails = viewSubmissionDetails;
    window.handleFormSubmission = handleFormSubmission;
    window.toggleMobileNav = toggleMobileNav;
    window.exportData = exportData;
    window.importData = importData;
    window.clearAllSubmissions = clearAllSubmissions;
    
    // Check if admin was previously logged in
    if (localStorage.getItem('isAdminLoggedIn') === 'true') {
        isAdminLoggedIn = true;
        if (window.location.hash === '#admin') {
            showPage('admin');
        }
    }
    
    // Load sample data for demo purposes
    loadSampleData();
    console.log('Loaded submissions:', window.foodSubmissions);
    
    // Set up form submission handler
    const donationForm = document.getElementById('donationForm');
    if (donationForm) {
        donationForm.addEventListener('submit', handleFormSubmission);
    }
    
    // Set up admin login handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleAdminLogin);
    }
    
    // Set up search and filter handlers
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', filterSubmissions);
    }
    
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', filterSubmissions);
    }
    
    // Set minimum date for event date picker to today
    const eventDate = document.getElementById('eventDate');
    if (eventDate) {
        const today = new Date().toISOString().split('T')[0];
        eventDate.min = today;
        
        // Add change event listener to clear any validation styling
        eventDate.addEventListener('change', function() {
            this.style.borderColor = '';
        });
    }
    
    // Add change listeners to clear validation styling
    const formInputs = document.querySelectorAll('#donationForm input, #donationForm select, #donationForm textarea');
    formInputs.forEach(input => {
        input.addEventListener('change', function() {
            this.style.borderColor = '';
        });
        input.addEventListener('input', function() {
            this.style.borderColor = '';
        });
    });
    
    // Show home page by default
    showPage('home');
});

// Page navigation
function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Special handling for admin page
    if (pageId === 'admin') {
        // Check both the local variable and localStorage
        if (isAdminLoggedIn || localStorage.getItem('isAdminLoggedIn') === 'true') {
            isAdminLoggedIn = true; // Ensure the variable is set
            localStorage.setItem('isAdminLoggedIn', 'true'); // Ensure localStorage is set
            document.getElementById('adminLogin').classList.add('hidden');
            document.getElementById('adminDashboard').classList.remove('hidden');
            renderSubmissions();
        } else {
            document.getElementById('adminLogin').classList.remove('hidden');
            document.getElementById('adminDashboard').classList.add('hidden');
        }
    }
}

// Initialize EmailJS with your public key
(function initEmailJS() {
    emailjs.init("D-o91n36sxTNelslJ"); // Replace with your EmailJS public key
})();

// Form submission handler
function handleFormSubmission(event) {
    event.preventDefault();
    console.log('Form submission started');
    
    const form = event.target;
    const formData = new FormData(form);
    if (!window.foodSubmissions) {
        window.foodSubmissions = [];
    }
    
    // Validate form
    if (!validateForm(form)) {
        return;
    }
    
    // Create submission object
    const submission = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        eventName: formData.get('eventName'),
        contactName: formData.get('contactName'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        location: formData.get('location'),
        eventDate: formData.get('eventDate'),
        eventTime: formData.get('eventTime'),
        endTime: formData.get('endTime'),
        pickupTime: formData.get('pickupTime'),
        foodType: formData.get('foodType'),
        quantity: formData.get('quantity'),
        notes: formData.get('notes') || '',
        status: 'Pending'
    };

    // Format email content
    const emailContent = `
    New Food Donation Report

    Event Details:
    - Event Type: ${submission.eventName}
    - Date: ${formatDate(submission.eventDate)}
    - Time: ${submission.eventTime} to ${submission.endTime}
    - Pickup Preference: ${submission.pickupTime}

    Contact Information:
    - Name: ${submission.contactName}
    - Phone: ${submission.phone}
    - Email: ${submission.email}

    Food Details:
    - Type: ${submission.foodType}
    - Quantity: ${submission.quantity}
    - Location: ${submission.location}
    - Notes: ${submission.notes}

    Submitted at: ${formatDateTime(submission.timestamp)}
    `;

    // Send email notification using EmailJS
    const templateParams = {
        name: submission.contactName,
        email: submission.email,
        phone: submission.phone,
        event_type: submission.eventName,
        location: submission.location,
        event_date: formatDate(submission.eventDate),
        event_time: submission.eventTime,
        end_time: submission.endTime,
        pickup_time: submission.pickupTime,
        food_type: submission.foodType,
        quantity: submission.quantity,
        notes: submission.notes || 'No notes provided'
    };

    // Add to submissions array first
    window.foodSubmissions.push(submission);
    // Save to localStorage
    localStorage.setItem('foodSubmissions', JSON.stringify(window.foodSubmissions));
    console.log('Submission added to array:', submission);

    // Try to send email, but continue even if email fails
    emailjs.send(
        "service_0tw8owi",
        "template_ijtmckw", 
        templateParams
    ).then(
        function(response) {
            console.log("Email sent successfully!", response);
        },
        function(error) {
            console.error("Failed to send email:", error);
            // Don't block the submission if email fails
            console.log("Continuing despite email error");
        }
    ).finally(function() {
        // Always hide form and show success message
        document.getElementById('donationForm').classList.add('hidden');
        document.getElementById('successMessage').classList.remove('hidden');
        // Stay on the donate page
        showPage('donate');
    });
    
    console.log('New food submission:', submission);
}

// Form validation
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    let firstInvalidField = null;
    
    requiredFields.forEach(field => {
        if (!field.value || !field.value.trim()) {
            field.style.borderColor = 'var(--color-error)';
            if (!firstInvalidField) {
                firstInvalidField = field;
            }
            isValid = false;
        } else {
            field.style.borderColor = '';
        }
    });
    
    // Additional validation for email
    const email = form.querySelector('#email');
    if (email && email.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.value)) {
            email.style.borderColor = 'var(--color-error)';
            if (!firstInvalidField) {
                firstInvalidField = email;
            }
            isValid = false;
        }
    }
    
    // Additional validation for phone
    const phone = form.querySelector('#phone');
    if (phone && phone.value) {
        const phoneRegex = /^[\d\s\-\(\)\+]+$/;
        if (!phoneRegex.test(phone.value) || phone.value.replace(/\D/g, '').length < 10) {
            phone.style.borderColor = 'var(--color-error)';
            if (!firstInvalidField) {
                firstInvalidField = phone;
            }
            isValid = false;
        }
    }
    
    // Date validation - event date should not be in the past
    const eventDate = form.querySelector('#eventDate');
    if (eventDate && eventDate.value) {
        const selectedDate = new Date(eventDate.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            eventDate.style.borderColor = 'var(--color-error)';
            if (!firstInvalidField) {
                firstInvalidField = eventDate;
            }
            isValid = false;
        }
    }
    
    // Time validation - end time should be after start time
    const eventTime = form.querySelector('#eventTime');
    const endTime = form.querySelector('#endTime');
    if (eventTime && endTime && eventTime.value && endTime.value) {
        if (endTime.value <= eventTime.value) {
            endTime.style.borderColor = 'var(--color-error)';
            if (!firstInvalidField) {
                firstInvalidField = endTime;
            }
            isValid = false;
        }
    }
    
    if (!isValid) {
        // Scroll to first invalid field
        if (firstInvalidField) {
            firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => firstInvalidField.focus(), 300);
        }
        
        // Show error message
        alert('Please fill in all required fields correctly and ensure all information is valid.');
    }
    
    return isValid;
}

// Reset form
function resetForm() {
    const form = document.getElementById('donationForm');
    const successMessage = document.getElementById('successMessage');
    
    form.reset();
    form.classList.remove('hidden');
    successMessage.classList.add('hidden');
    
    // Clear any validation styling
    const allInputs = form.querySelectorAll('input, select, textarea');
    allInputs.forEach(input => {
        input.style.borderColor = '';
    });
    
    // Reset date minimum
    const eventDate = document.getElementById('eventDate');
    if (eventDate) {
        const today = new Date().toISOString().split('T')[0];
        eventDate.min = today;
    }
}

// Admin login handler
function handleAdminLogin(event) {
    event.preventDefault();
    
    const password = document.getElementById('adminPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    if (password === ADMIN_PASSWORD) {
        isAdminLoggedIn = true;
        localStorage.setItem('isAdminLoggedIn', 'true');
        errorDiv.classList.add('hidden');
        document.getElementById('adminLogin').classList.add('hidden');
        document.getElementById('adminDashboard').classList.remove('hidden');
        renderSubmissions();
    } else {
        errorDiv.classList.remove('hidden');
        document.getElementById('adminPassword').value = '';
    }
}

// Logout function
// Function to export submissions data
function exportData() {
    const data = {
        submissions: window.foodSubmissions,
        exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `food-rescue-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Function to import submissions data
function importData(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);
                if (data.submissions && Array.isArray(data.submissions)) {
                    if (confirm('This will replace all existing submissions. Continue?')) {
                        window.foodSubmissions = data.submissions;
                        localStorage.setItem('foodSubmissions', JSON.stringify(window.foodSubmissions));
                        renderSubmissions();
                        alert('Data imported successfully!');
                    }
                } else {
                    alert('Invalid data format');
                }
            } catch (error) {
                alert('Error importing data: ' + error.message);
            }
        };
        reader.readAsText(file);
    }
    // Reset the file input
    event.target.value = '';
}

// Function to clear all submissions (can be used if needed)
function clearAllSubmissions() {
    if (confirm('Are you sure you want to clear all submissions? This cannot be undone.')) {
        window.foodSubmissions = [];
        localStorage.setItem('foodSubmissions', JSON.stringify(window.foodSubmissions));
        renderSubmissions();
    }
}

function logout() {
    isAdminLoggedIn = false;
    localStorage.removeItem('isAdminLoggedIn');
    document.getElementById('adminLogin').classList.remove('hidden');
    document.getElementById('adminDashboard').classList.add('hidden');
    document.getElementById('adminPassword').value = '';
    document.getElementById('loginError').classList.add('hidden');
}

// Render submissions in admin dashboard
function renderSubmissions(filteredSubmissions = null) {
    console.log('Rendering submissions:', window.foodSubmissions); // Debug log
    const submissionsToShow = filteredSubmissions || window.foodSubmissions;
    const submissionsBody = document.getElementById('submissionsBody');
    const noSubmissions = document.getElementById('noSubmissions');
    
    if (submissionsToShow.length === 0) {
        submissionsBody.innerHTML = '';
        noSubmissions.classList.remove('hidden');
        return;
    }
    
    noSubmissions.classList.add('hidden');
    
    submissionsBody.innerHTML = submissionsToShow.map(submission => `
        <div class="table-row">
            <div class="table-cell">${formatDate(submission.eventDate)}</div>
            <div class="table-cell">
                <strong>${submission.contactName}</strong><br>
                <small>${submission.phone}</small><br>
                <small>${submission.email}</small>
            </div>
            <div class="table-cell">
                <strong>${submission.eventName}</strong><br>
                <small>${submission.location.substring(0, 30)}...</small>
            </div>
            <div class="table-cell">${submission.foodType}</div>
            <div class="table-cell">${submission.quantity}</div>
            <div class="table-cell">
                <span class="status-badge ${submission.status.toLowerCase()}">${submission.status}</span>
            </div>
            <div class="table-cell">
                <select class="action-select form-control" onchange="updateStatus(${submission.id}, this.value)">
                    <option value="">Change Status</option>
                    ${statuses.map(status => `
                        <option value="${status}" ${submission.status === status ? 'selected' : ''}>
                            ${status}
                        </option>
                    `).join('')}
                </select>
                <br><br>
                <button class="btn btn--sm btn--outline" onclick="viewSubmissionDetails(${submission.id})">View Details</button>
            </div>
        </div>
    `).join('');
}

// Update submission status
function updateStatus(submissionId, newStatus) {
    if (!newStatus) return;
    
    const submission = window.foodSubmissions.find(sub => sub.id === submissionId);
    if (submission) {
        submission.status = newStatus;
        submission.updatedAt = new Date().toISOString();
        // Save updated submissions to localStorage
        localStorage.setItem('foodSubmissions', JSON.stringify(window.foodSubmissions));
        renderSubmissions();
        
        console.log(`Status updated for submission ${submissionId}: ${newStatus}`);
    }
}

// View submission details - improved modal-like display
function viewSubmissionDetails(submissionId) {
    const submission = window.foodSubmissions.find(sub => sub.id === submissionId);
    if (!submission) return;
    
    // Create a formatted details string
    const details = `FOOD DONATION DETAILS

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📅 EVENT INFORMATION
   Event Type: ${submission.eventName}
   Event Date: ${formatDate(submission.eventDate)}
   Start Time: ${formatTime(submission.eventTime)}
   End Time: ${formatTime(submission.endTime)}

📍 LOCATION
   ${submission.location}

👤 CONTACT DETAILS
   Name: ${submission.contactName}
   Phone: ${submission.phone}
   Email: ${submission.email}

🍽️ FOOD DETAILS
   Type: ${submission.foodType}
   Quantity: ${submission.quantity}
   Pickup Preference: ${submission.pickupTime}

📋 STATUS & NOTES
   Current Status: ${submission.status}
   Special Notes: ${submission.notes || 'None provided'}

📊 TRACKING INFO
   Submitted: ${formatDateTime(submission.timestamp)}${submission.updatedAt ? `
   Last Updated: ${formatDateTime(submission.updatedAt)}` : ''}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
    
    // Use confirm dialog for better UX
    const shouldUpdate = confirm(details + '\n\nWould you like to update the status of this submission?');
    
    if (shouldUpdate) {
        const newStatus = prompt('Enter new status (Pending, Contacted, Scheduled, Completed, Cancelled):');
        if (newStatus && statuses.includes(newStatus)) {
            updateStatus(submissionId, newStatus);
        } else if (newStatus) {
            alert('Invalid status. Please use one of: ' + statuses.join(', '));
        }
    }
}

// Filter submissions
function filterSubmissions() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    
    let filtered = foodSubmissions;
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(submission => 
            submission.contactName.toLowerCase().includes(searchTerm) ||
            submission.eventName.toLowerCase().includes(searchTerm) ||
            submission.location.toLowerCase().includes(searchTerm) ||
            submission.email.toLowerCase().includes(searchTerm) ||
            submission.phone.includes(searchTerm) ||
            submission.foodType.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply status filter
    if (statusFilter) {
        filtered = filtered.filter(submission => submission.status === statusFilter);
    }
    
    renderSubmissions(filtered);
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function formatTime(timeString) {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Load sample data for demonstration
function loadSampleData() {
    // Load existing submissions from localStorage
    const savedSubmissions = localStorage.getItem('foodSubmissions');
    if (savedSubmissions) {
        window.foodSubmissions = JSON.parse(savedSubmissions);
    } else {
        window.foodSubmissions = [];
        // Initialize localStorage
        localStorage.setItem('foodSubmissions', JSON.stringify(window.foodSubmissions));
    }
}

// Mobile navigation toggle (if needed for smaller screens)
function toggleMobileNav() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('mobile-open');
}

// Make functions available globally
function exportGlobalFunctions() {
    window.showPage = showPage;
    window.resetForm = resetForm;
    window.logout = logout;
    window.updateStatus = updateStatus;
    window.viewSubmissionDetails = viewSubmissionDetails;
    window.handleFormSubmission = handleFormSubmission;
    window.toggleMobileNav = toggleMobileNav;
}

// Export functions when the document is loaded
document.addEventListener('DOMContentLoaded', exportGlobalFunctions);