// script.js
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;

    // Check for saved theme preference 
    const savedTheme = localStorage.getItem('theme') || 
                      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    
    //  saved theme
    htmlElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    // Toggle theme on button click
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            htmlElement.setAttribute('data-theme', newTheme);
            updateThemeIcon(newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    function updateThemeIcon(theme) {
        if (!themeToggle) return;
        themeToggle.innerHTML = theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }

    // Form handling with image storage
    const reportForm = document.getElementById('litterReport');
    if (reportForm) {
    reportForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Save to localStorage 
        const fileInput = document.getElementById('photo');
        if (fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const galleryImages = JSON.parse(localStorage.getItem('galleryImages') || '[]');
                galleryImages.push({
                    src: event.target.result,
                    location: document.getElementById('location').value,
                    date: document.getElementById('date').value,
                    description: document.getElementById('description').value
                });
                localStorage.setItem('galleryImages', JSON.stringify(galleryImages));
            };
            reader.readAsDataURL(fileInput.files[0]);
        }
        
        // Submit to Formspree
        fetch(reportForm.action, {
            method: 'POST',
            body: new FormData(reportForm),
            headers: {
                'Accept': 'application/json'
            }
        })
        .then(response => {
            showConfirmation();
            reportForm.reset();
            document.getElementById('filePreview').style.display = 'none';
        })
        .catch(error => {
            console.error('Error:', error);
        });
    });
}

    // File preview functionality
    const photoInput = document.getElementById('photo');
    if (photoInput) {
        photoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    const preview = document.getElementById('filePreview');
                    preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
                    preview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Close confirmation message
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('close-button')) {
            document.querySelector('.confirmation-message')?.remove();
        }
    });

    // Load gallery images if on gallery page
    if (document.getElementById('galleryGrid')) {
        loadGalleryImages();
    }
});

function showConfirmation() {
    const confirmation = document.createElement('div');
    confirmation.className = 'confirmation-message';
    confirmation.innerHTML = `
        <div class="confirmation-content">
            <i class="fas fa-check-circle"></i>
            <h3>Report Submitted Successfully!</h3>
            <p>Thank you for helping keep our village clean.</p>
            <button class="close-button">OK</button>
        </div>
    `;
    document.body.appendChild(confirmation);
}

function loadGalleryImages() {
    const galleryImages = JSON.parse(localStorage.getItem('galleryImages') || '[]');
    const galleryGrid = document.getElementById('galleryGrid');
    
    if (galleryImages.length === 0) {
        galleryGrid.innerHTML = '<p class="no-images">No images reported yet. Be the first to report littering!</p>';
    } else {
        galleryGrid.innerHTML = galleryImages.map((img, index) => `
            <div class="gallery-item">
                <img src="${img.src}" alt="Reported litter">
                <div class="gallery-item-info">
                    <p><strong>Location:</strong> ${img.location || 'Not specified'}</p>
                    <p><strong>Date:</strong> ${img.date || 'Not specified'}</p>
                    <p><strong>Description:</strong> ${img.description || 'No description provided'}</p>
                </div>
            </div>
        `).join('');
    }
}

// Vue.js Feedback App
if (document.getElementById('app')) {
    new Vue({
        el: '#app',
        data: {
            newFeedback: {
                name: '',
                email: '',
                message: '',
                date: new Date(),
                isAdmin: false
            },
            showAllFeedback: false,
            feedback: JSON.parse(localStorage.getItem('feedback') || '[]') || [
                {
                    name: "John Doe",
                    email: "john@example.com",
                    message: "Great service! My area is much cleaner now.",
                    date: "2025-06-06T12:00:00",
                    isAdmin: false
                },
                {
                    name: "Jane Smith",
                    email: "jane@example.com",
                    message: "The waste collection has improved significantly.",
                    date: "2025-06-05T10:30:00",
                    isAdmin: false
                },
                {
                    name: "Robert Johnson",
                    email: "robert@example.com",
                    message: "Quick response to my complaint about illegal dumping.",
                    date: "2025-06-04T15:45:00",
                    isAdmin: false
                },
                {
                    name: "Admin User",
                    email: "admin@example.com",
                    message: "This is a hidden comment that only admins should see.",
                    date: "2025-06-03T09:15:00",
                    isAdmin: true
                }
            ]
        },
        computed: {
            visibleFeedback() {
                // Filter out admin messages 
                const publicFeedback = this.feedback.filter(item => !item.isAdmin);
                return this.showAllFeedback ? publicFeedback : publicFeedback.slice(0, 3);
            }
        },
        methods: {
            submitFeedback() {
                if (this.newFeedback.name.trim() && 
                    this.newFeedback.email.trim() && 
                    this.newFeedback.message.trim()) {
                    
                    const feedback = {
                        name: this.newFeedback.name.trim(),
                        email: this.newFeedback.email.trim(),
                        message: this.newFeedback.message.trim(),
                        date: new Date().toISOString(),
                        isAdmin: false
                    };
                    
                    this.feedback.unshift(feedback);
                    localStorage.setItem('feedback', JSON.stringify(this.feedback));
                    
                    // Reset form
                    this.newFeedback = {
                        name: '',
                        email: '',
                        message: '',
                        date: new Date(),
                        isAdmin: false
                    };
                    
                    alert('Thank you for your feedback!');
                } else {
                    alert('Please fill in all fields.');
                }
            },
            formatDate(dateString) {
                const date = new Date(dateString);
                return date.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                });
            }
        }
    });
}
// Add animation delays to cards
document.addEventListener('DOMContentLoaded', function() {
   
    
    // Add animation delays to cards
    const cards = document.querySelectorAll('.event-card, .past-event, .contact-card, .feedback-item');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Modern form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const inputs = form.querySelectorAll('input[required], textarea[required]');
            let isValid = true;
            
            inputs.forEach(input => {
                if (!input.value.trim()) {
                    input.style.borderColor = 'red';
                    isValid = false;
                } else {
                    input.style.borderColor = '';
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                alert('Please fill in all required fields.');
            }
        });
    });
});
