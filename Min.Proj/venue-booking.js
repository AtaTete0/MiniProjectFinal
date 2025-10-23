// Initialize bookings from localStorage or use default data
let bookings = JSON.parse(localStorage.getItem('venueBookings')) || [
    {
        id: 1,
        department: "Computer Science",
        eventName: "Tech Symposium",
        date: "2025-03-15",
        startTime: "10:00",
        endTime: "16:00",
        location: "Auditorium",
        status: "booked"
    },
    {
        id: 2,
        department: "Mathematics",
        eventName: "Math Olympiad",
        date: "2025-03-20",
        startTime: "09:00",
        endTime: "12:00",
        location: "Seminar 2",
        status: "booked"
    }
];

// DOM elements
const venueBookingForm = document.getElementById('venueBookingForm');
const bookingsContainer = document.getElementById('bookingsContainer');

// Track if we're editing
let isEditing = false;
let editingId = null;

// Display bookings
function displayBookings() {
    bookingsContainer.innerHTML = '';
    
    if (bookings.length === 0) {
        bookingsContainer.innerHTML = '<p>No bookings found.</p>';
        return;
    }
    
    bookings.forEach(booking => {
        const bookingCard = document.createElement('div');
        bookingCard.className = `booking-card ${booking.status}`;
        
        const statusClass = booking.status === 'booked' ? 'booked-status' : 'available-status';
        
        // Only show admin controls if admin is logged in
        const adminControlsHTML = isAdmin ? `
            <div class="admin-controls">
                <button class="edit" onclick="editBooking(${booking.id})">Edit</button>
                <button class="delete" onclick="deleteBooking(${booking.id})">Delete</button>
            </div>
        ` : '';
        
        bookingCard.innerHTML = `
            <div class="availability-status ${statusClass}">${booking.status.toUpperCase()}</div>
            <h4>${booking.eventName}</h4>
            <p><strong>Department:</strong> ${booking.department}</p>
            <p><strong>Date:</strong> ${booking.date}</p>
            <p><strong>Time:</strong> ${booking.startTime} - ${booking.endTime}</p>
            <p><strong>Location:</strong> ${booking.location}</p>
            ${booking.status === 'booked' ? 
                `<div class="suggestions">
                    <h5>Venue is booked. Suggested alternatives:</h5>
                    <p>${getAlternativeVenues(booking.location)}</p>
                </div>` : ''
            }
            ${adminControlsHTML}
        `;
        
        bookingsContainer.appendChild(bookingCard);
    });
}

// Get alternative venues
function getAlternativeVenues(bookedVenue) {
    const allVenues = ["Seminar 1", "Seminar 2", "Seminar 3", "Auditorium"];
    const alternatives = allVenues.filter(venue => venue !== bookedVenue);
    return alternatives.join(', ');
}

// Check venue availability
function isVenueAvailable(location, date, startTime, endTime, excludeId = null) {
    return !bookings.some(booking => {
        if (excludeId && booking.id === excludeId) return false;
        if (booking.location === location && booking.date === date) {
            // Simple time overlap check
            return !(endTime <= booking.startTime || startTime >= booking.endTime);
        }
        return false;
    });
}

// Handle form submission
venueBookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const department = document.getElementById('department').value;
    const eventName = document.getElementById('eventName').value;
    const date = document.getElementById('date').value;
    const startTime = document.getElementById('startTime').value;
    const endTime = document.getElementById('endTime').value;
    const location = document.getElementById('location').value;
    
    // Check if venue is available (only for new bookings, not edits)
    const available = isEditing ? true : isVenueAvailable(location, date, startTime, endTime, editingId);
    
    if (isEditing && editingId) {
        // Update existing booking
        const bookingIndex = bookings.findIndex(b => b.id === editingId);
        if (bookingIndex !== -1) {
            bookings[bookingIndex] = {
                ...bookings[bookingIndex],
                department,
                eventName,
                date,
                startTime,
                endTime,
                location,
                status: available ? 'available' : 'booked'
            };
        }
        isEditing = false;
        editingId = null;
        document.querySelector('.booking-form button[type="submit"]').textContent = 'Check Availability & Book';
    } else {
        // Add new booking
        const newBooking = {
            id: bookings.length > 0 ? Math.max(...bookings.map(b => b.id)) + 1 : 1,
            department,
            eventName,
            date,
            startTime,
            endTime,
            location,
            status: available ? 'available' : 'booked'
        };
        bookings.push(newBooking);
    }
    
    localStorage.setItem('venueBookings', JSON.stringify(bookings));
    displayBookings();
    venueBookingForm.reset();
    
    if (!available && !isEditing) {
        alert(`The ${location} is already booked for the selected time. Your booking has been marked as "booked" with alternative suggestions.`);
    } else if (isEditing) {
        alert('Booking updated successfully!');
    } else {
        alert('Venue booked successfully!');
    }
});

// Edit booking (admin only)
function editBooking(id) {
    if (!checkAdminPermission()) return;
    
    const booking = bookings.find(b => b.id === id);
    if (!booking) return;
    
    // Fill form with booking data
    document.getElementById('department').value = booking.department;
    document.getElementById('eventName').value = booking.eventName;
    document.getElementById('date').value = booking.date;
    document.getElementById('startTime').value = booking.startTime;
    document.getElementById('endTime').value = booking.endTime;
    document.getElementById('location').value = booking.location;
    
    // Set editing mode
    isEditing = true;
    editingId = id;
    document.querySelector('.booking-form button[type="submit"]').textContent = 'Update Booking';
    
    // Scroll to form
    document.querySelector('.booking-form').scrollIntoView({ behavior: 'smooth' });
}

// Delete booking (admin only)
function deleteBooking(id) {
    if (!checkAdminPermission()) return;
    
    if (confirm('Are you sure you want to delete this booking?')) {
        bookings = bookings.filter(booking => booking.id !== id);
        localStorage.setItem('venueBookings', JSON.stringify(bookings));
        displayBookings();
        alert('Booking deleted successfully!');
    }
}

// Reset form when admin logs out
function resetForm() {
    if (!isAdmin && isEditing) {
        isEditing = false;
        editingId = null;
        venueBookingForm.reset();
        document.querySelector('.booking-form button[type="submit"]').textContent = 'Check Availability & Book';
    }
}

// Initialize display
displayBookings();