import React, { useState, useEffect } from 'react';
import { 
  subscribeToBookings, 
  createBooking, 
  updateBookingStatus 
} from '../services/bookingService';

export default function Booking() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bloodType: 'O+',
    date: '',
    time: ''
  });

  const [appointments, setAppointments] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Subscribe to live Firebase updates on mount
  useEffect(() => {
    const unsubscribe = subscribeToBookings(
      (data) => {
        setAppointments(data);
        setLoading(false);
      },
      (error) => {
        console.error('Failed to sync bookings:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.date || !formData.time) {
      alert('Please fill in all required fields.');
      return;
    }

    try {
      await createBooking(formData);
      setSuccessMsg(`Appointment requested for ${formData.name}!`);

      setFormData({
        name: '',
        phone: '',
        bloodType: 'O+',
        date: '',
        time: ''
      });

      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Error saving booking:', err);
      alert('Failed to save booking. Please try again.');
    }
  };

  const handleConfirm = async (id) => {
    try {
      await updateBookingStatus(id, 'Confirmed');
    } catch (err) {
      console.error('Failed to confirm appointment:', err);
    }
  };

  const handleReject = async (id) => {
    try {
      await updateBookingStatus(id, 'Rejected');
    } catch (err) {
      console.error('Failed to reject appointment:', err);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return { bg: '#DEF7EC', color: '#03543F' };
      case 'Rejected':
        return { bg: '#FDE8E8', color: '#9B1C1C' };
      default:
        return { bg: '#FEF08A', color: '#713F12' };
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h2 style={{ color: '#111827', marginBottom: '8px', fontSize: '1.75rem' }}>
        Donation Booking
      </h2>
      <p style={{ color: '#6B7280', marginBottom: '24px' }}>
        Schedule a blood donation appointment or manage upcoming requests.
      </p>

      {successMsg && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#DEF7EC',
          color: '#03543F',
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #BCF0DA',
          fontWeight: '500'
        }}>
          ✅ {successMsg}
        </div>
      )}

      {/* BOOKING FORM CARD */}
      <div style={{
        background: '#ffffff',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
        border: '1px solid #E5E7EB',
        marginBottom: '32px'
      }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '1.25rem', color: '#1F2937' }}>
          Book a Blood Donation Appointment
        </h3>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              Full Name
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              placeholder="e.g. +254712345678"
              value={formData.phone}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              Blood Group
            </label>
            <select
              name="bloodType"
              value={formData.bloodType}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                outline: 'none',
                backgroundColor: '#fff',
                boxSizing: 'border-box'
              }}
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              Date
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              Time Slot
            </label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', marginTop: '8px' }}>
            <button
              type="submit"
              style={{
                width: '100%',
                backgroundColor: '#E11D48',
                color: '#ffffff',
                padding: '12px 20px',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '1rem',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              Book Appointment
            </button>
          </div>
        </form>
      </div>

      {/* BOOKED APPOINTMENTS TABLE */}
      <div style={{
        background: '#ffffff',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
        border: '1px solid #E5E7EB'
      }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1.25rem', color: '#1F2937' }}>
          Recent Bookings ({appointments.length})
        </h3>

        {loading ? (
          <p style={{ color: '#6B7280' }}>Loading database records...</p>
        ) : appointments.length === 0 ? (
          <p style={{ color: '#9CA3AF', fontStyle: 'italic' }}>No bookings found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #E5E7EB', color: '#4B5563', fontSize: '0.875rem' }}>
                  <th style={{ padding: '12px 8px' }}>Donor Name</th>
                  <th style={{ padding: '12px 8px' }}>Phone</th>
                  <th style={{ padding: '12px 8px' }}>Group</th>
                  <th style={{ padding: '12px 8px' }}>Date</th>
                  <th style={{ padding: '12px 8px' }}>Time</th>
                  <th style={{ padding: '12px 8px' }}>Status</th>
                  <th style={{ padding: '12px 8px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => {
                  const badge = getStatusBadge(apt.status);
                  return (
                    <tr key={apt.id} style={{ borderBottom: '1px solid #F3F4F6', fontSize: '0.9rem' }}>
                      <td style={{ padding: '12px 8px', fontWeight: '500', color: '#111827' }}>{apt.name}</td>
                      <td style={{ padding: '12px 8px', color: '#4B5563' }}>{apt.phone}</td>
                      <td style={{ padding: '12px 8px' }}>
                        <span style={{
                          padding: '2px 8px',
                          backgroundColor: '#FEE2E2',
                          color: '#991B1B',
                          borderRadius: '12px',
                          fontWeight: '600',
                          fontSize: '0.75rem'
                        }}>
                          {apt.bloodType}
                        </span>
                      </td>
                      <td style={{ padding: '12px 8px', color: '#4B5563' }}>{apt.date}</td>
                      <td style={{ padding: '12px 8px', color: '#4B5563' }}>{apt.time}</td>
                      <td style={{ padding: '12px 8px' }}>
                        <span style={{
                          padding: '4px 10px',
                          backgroundColor: badge.bg,
                          color: badge.color,
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: '600'
                        }}>
                          {apt.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleConfirm(apt.id)}
                            disabled={apt.status === 'Confirmed'}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: apt.status === 'Confirmed' ? '#9CA3AF' : '#10B981',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              cursor: apt.status === 'Confirmed' ? 'not-allowed' : 'pointer'
                            }}
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => handleReject(apt.id)}
                            disabled={apt.status === 'Rejected'}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: apt.status === 'Rejected' ? '#9CA3AF' : '#EF4444',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              cursor: apt.status === 'Rejected' ? 'not-allowed' : 'pointer'
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}