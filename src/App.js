import React, { useState, useEffect } from 'react';
import './App.css';

// Blodd groups, api didnt provide them.
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function App() {
  
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [requestedIds, setRequestedIds] = useState([]);

  // api 
  useEffect(() => {
    const fetchDonors = async () => {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        const data = await response.json();
        
        // users to donors
        const transformedData = data.map((user, index) => ({
          id: user.id,
          name: user.name,
          city: user.address.city,
          // Randomly assign blood group and availability for the simulation
          bloodGroup: BLOOD_GROUPS[Math.floor(Math.random() * BLOOD_GROUPS.length)],
          isAvailable: Math.random() > 0.3 // 70% chance of being available
        }));

        setDonors(transformedData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchDonors();
  }, []); // Empty dependency array means "run once on mount"

  // --- DERIVED STATE (Logic for Filtering) ---
  // We don't need a separate state for "filteredDonors". 
  // It's better to calculate it on every render.
  const filteredDonors = donors.filter(donor => {
    const matchesGroup = selectedGroup === "" || donor.bloodGroup === selectedGroup;
    const matchesCity = donor.city.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGroup && matchesCity;
  });

  const availableCount = filteredDonors.filter(d => d.isAvailable).length;

  // --- INTERACTIVITY HANDLERS ---
  const handleRequest = (id) => {
    setRequestedIds([...requestedIds, id]);
  };

  // --- UI RENDERING ---
  return (
    <div className="app-container">
      <header>
        <h1>🩸 Community Blood Donor Finder</h1>
        <p>Total Available Donors in View: <strong>{availableCount}</strong></p>
      </header>

      <section className="controls">
        <select onChange={(e) => setSelectedGroup(e.target.value)} value={selectedGroup}>
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.map(group => <option key={group} value={group}>{group}</option>)}
        </select>

        <input 
          type="text" 
          placeholder="Search by city..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </section>

      {loading ? (
        <div className="spinner">Loading Donors...</div>
      ) : (
        <div className="donor-grid">
          {filteredDonors.length > 0 ? (
            filteredDonors.map(donor => (
              <div key={donor.id} className="donor-card">
                <h3>{donor.name}</h3>
                <p className="blood-badge">{donor.bloodGroup}</p>
                <p>📍 {donor.city}</p>
                <p>Status: {donor.isAvailable ? "✅ Available" : "❌ Busy"}</p>
                
                <button 
                  disabled={!donor.isAvailable || requestedIds.includes(donor.id)}
                  onClick={() => handleRequest(donor.id)}
                  className={requestedIds.includes(donor.id) ? "sent" : ""}
                >
                  {requestedIds.includes(donor.id) ? "Request Sent ✅" : "Request Help"}
                </button>
              </div>
            ))
          ) : (
            <p className="no-results">No donors found matching your criteria.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;