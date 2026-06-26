'use client'; // This MUST be line 1

import { useState } from 'react';
import { useRouter } from 'next/navigation'; // Using the correct App Router hook

export default function CreateDonationPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    foodDetails: '',
    quantity: '',
    pickupAddress: '',
    pickupTime: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');

      router.push('/dashboard'); 
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '40px auto', padding: '24px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', fontFamily: 'sans-serif' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>Create Food Donation</h2>
      {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>Food Details</label>
          <textarea name="foodDetails" required onChange={handleChange} value={formData.foodDetails} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} rows="3" />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>Quantity</label>
          <input type="text" name="quantity" required onChange={handleChange} value={formData.quantity} placeholder="e.g., 5 kg or Serves 20 people" style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>Pickup Address</label>
          <input type="text" name="pickupAddress" required onChange={handleChange} value={formData.pickupAddress} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>Preferred Pickup Time</label>
          <input type="datetime-local" name="pickupTime" required onChange={handleChange} value={formData.pickupTime} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
        </div>
        <button type="submit" disabled={loading} style={{ backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
          {loading ? 'Submitting...' : 'Post Donation'}
        </button>
      </form>
    </div>
  );
}