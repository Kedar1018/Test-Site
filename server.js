const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const Booking = require('./models/Booking');
const Contact = require('./models/Contact');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection with In-Memory Fallback
let isUsingMongoDB = false;
const inMemoryBookings = [];
const inMemoryContacts = [];

// Helper function to generate unique ID for fallback store
const generateId = () => Math.random().toString(36).substring(2, 9) + Date.now().toString(36);

console.log('Attempting to connect to MongoDB...');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/prajaktas_makeover')
  .then(() => {
    console.log('SUCCESS: Connected to MongoDB successfully.');
    isUsingMongoDB = true;
  })
  .catch(err => {
    console.warn('\n================================================================');
    console.warn('WARNING: Could not connect to MongoDB database.');
    console.warn('Reason:', err.message);
    console.warn('Action: Server is running in LOCAL MEMORY mode.');
    console.warn('Bookings and messages will be stored in-memory during this session.');
    console.warn('Make sure MongoDB is running to persist data permanently.');
    console.warn('================================================================\n');
  });

// API Routes

// Create Booking
app.post('/api/bookings', async (req, res) => {
  try {
    const { name, email, phone, date, time, service, notes } = req.body;

    if (!name || !email || !phone || !date || !time || !service) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
    }

    if (isUsingMongoDB) {
      const newBooking = new Booking({ name, email, phone, date, time, service, notes });
      await newBooking.save();
      return res.status(201).json({ success: true, db: 'mongodb', data: newBooking });
    } else {
      const mockBooking = {
        _id: generateId(),
        name,
        email,
        phone,
        date,
        time,
        service,
        notes,
        status: 'Pending',
        createdAt: new Date()
      };
      inMemoryBookings.push(mockBooking);
      return res.status(201).json({ success: true, db: 'memory', data: mockBooking });
    }
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ success: false, message: 'Server error processing booking request.', error: error.message });
  }
});

// Get All Bookings (For Dashboard)
app.get('/api/bookings', async (req, res) => {
  try {
    if (isUsingMongoDB) {
      const bookings = await Booking.find().sort({ date: 1, time: 1 });
      return res.json({ success: true, db: 'mongodb', data: bookings });
    } else {
      // Sort in-memory bookings by date
      const sortedBookings = [...inMemoryBookings].sort((a, b) => new Date(a.date) - new Date(b.date));
      return res.json({ success: true, db: 'memory', data: sortedBookings });
    }
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ success: false, message: 'Server error fetching bookings.', error: error.message });
  }
});

// Update Booking Status
app.patch('/api/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Pending', 'Confirmed', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    if (isUsingMongoDB) {
      const updatedBooking = await Booking.findByIdAndUpdate(id, { status }, { new: true });
      if (!updatedBooking) {
        return res.status(404).json({ success: false, message: 'Booking not found.' });
      }
      return res.json({ success: true, db: 'mongodb', data: updatedBooking });
    } else {
      const booking = inMemoryBookings.find(b => b._id === id);
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found in memory.' });
      }
      booking.status = status;
      return res.json({ success: true, db: 'memory', data: booking });
    }
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({ success: false, message: 'Server error updating status.', error: error.message });
  }
});

// Delete Booking (Cancel)
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isUsingMongoDB) {
      const deletedBooking = await Booking.findByIdAndDelete(id);
      if (!deletedBooking) {
        return res.status(404).json({ success: false, message: 'Booking not found.' });
      }
      return res.json({ success: true, db: 'mongodb', message: 'Booking deleted successfully.' });
    } else {
      const index = inMemoryBookings.findIndex(b => b._id === id);
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Booking not found in memory.' });
      }
      inMemoryBookings.splice(index, 1);
      return res.json({ success: true, db: 'memory', message: 'Booking deleted from memory.' });
    }
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ success: false, message: 'Server error deleting booking.', error: error.message });
  }
});

// Create Contact Message
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    if (isUsingMongoDB) {
      const newContact = new Contact({ name, email, subject, message });
      await newContact.save();
      return res.status(201).json({ success: true, db: 'mongodb', message: 'Message sent successfully.' });
    } else {
      const mockContact = {
        _id: generateId(),
        name,
        email,
        subject,
        message,
        createdAt: new Date()
      };
      inMemoryContacts.push(mockContact);
      return res.status(201).json({ success: true, db: 'memory', message: 'Message saved in memory.' });
    }
  } catch (error) {
    console.error('Error saving contact query:', error);
    res.status(500).json({ success: false, message: 'Server error processing contact query.', error: error.message });
  }
});

// Health check / Database status API
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    database: isUsingMongoDB ? 'mongodb' : 'memory_fallback',
    mongodbUri: isUsingMongoDB ? 'connected' : process.env.MONGODB_URI
  });
});

// Catch-all route to serve static index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your web browser`);
});
