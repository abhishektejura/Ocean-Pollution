// Mock API data for pollution details
function fetchPollutionData(lat, lon) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          location: `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`,
          ph: (6.5 + Math.random() * 1.5).toFixed(2),
          plastic: Math.floor(Math.random() * 100),
          chemicals: (Math.random() * 10).toFixed(2),
          oil: (Math.random() * 5).toFixed(2),
          microplastics: Math.floor(Math.random() * 5000),
          debris: Math.floor(Math.random() * 200),
        });
      }, 1000);
    });
  }
  
  // Fetch location name using Nominatim API
  async function fetchLocationName(lat, lon) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      return data.address
        ? `${data.address.city || data.address.town || data.address.village || 'Unknown'}, ${data.address.state || 'Unknown'}, ${data.address.country || 'Unknown'}`
        : 'Unknown Location';
    } catch (error) {
      console.error('Error fetching location name:', error);
      return 'Failed to fetch location. Try again later.';
    }
  }
  
  // Initialize the map
  const map = L.map('map').setView([20, 78], 5); // Centered over India
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© OpenStreetMap contributors',
  }).addTo(map);
  
  // Initialize Chart.js for pollution graph
  let pollutionChart = null;
  function updateGraph(data) {
    const ctx = document.getElementById('pollution-graph').getContext('2d');
    const chartData = {
      labels: ['Plastic', 'Chemicals', 'Oil', 'Microplastics', 'Marine Debris'],
      datasets: [
        {
          label: 'Pollution Data',
          data: [data.plastic, data.chemicals, data.oil, data.microplastics, data.debris],
          backgroundColor: [
            'rgba(255, 99, 132, 0.6)',
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 206, 86, 0.6)',
            'rgba(75, 192, 192, 0.6)',
            'rgba(153, 102, 255, 0.6)',
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };
  
    if (pollutionChart) {
      pollutionChart.destroy();
    }
  
    pollutionChart = new Chart(ctx, {
      type: 'bar',
      data: chartData,
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }
  
  // Click event to fetch pollution and location data
  map.on('click', async function (e) {
    const { lat, lng } = e.latlng;
  
    // Show loading animation
    document.getElementById('loading').style.display = 'flex';
    document.getElementById('location').textContent = 'Fetching location...';
    document.getElementById('ph').textContent = 'Fetching...';
    document.getElementById('plastic').textContent = 'Fetching...';
    document.getElementById('chemicals').textContent = 'Fetching...';
    document.getElementById('oil').textContent = 'Fetching...';
    document.getElementById('microplastics').textContent = 'Fetching...';
    document.getElementById('debris').textContent = 'Fetching...';
  
    try {
      // Fetch location name
      const locationName = await fetchLocationName(lat, lng);
  
      // Fetch pollution data
      const data = await fetchPollutionData(lat, lng);
  
      // Update UI with fetched data
      document.getElementById('location').textContent = `${locationName} (Lat: ${lat.toFixed(4)}, Lon: ${lng.toFixed(4)})`;
      document.getElementById('ph').textContent = data.ph;
      document.getElementById('plastic').textContent = `${data.plastic} kg`;
      document.getElementById('chemicals').textContent = `${data.chemicals} ppm`;
      document.getElementById('oil').textContent = `${data.oil} gallons`;
      document.getElementById('microplastics').textContent = `${data.microplastics} particles`;
      document.getElementById('debris').textContent = `${data.debris} kg`;
  
      // Update graph
      updateGraph(data);
  
      // Place a marker at the clicked location
      L.marker([lat, lng])
        .addTo(map)
        .bindPopup(`<b>Location:</b> ${locationName}<br><b>Plastic:</b> ${data.plastic} kg`)
        .openPopup();
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to fetch data. Please try again.');
    } finally {
      // Hide loading animation after data is fetched
      document.getElementById('loading').style.display = 'none';
    }
  });
  