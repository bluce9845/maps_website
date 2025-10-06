document.addEventListener('DOMContentLoaded', () => {

    // --- ELEMEN DOM ---
    const map = L.map('map').setView([-6.2088, 106.8456], 13);
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const resultsPanel = document.getElementById('results-panel');
    const resultsList = document.getElementById('results-list');
    const closePanelBtn = document.getElementById('close-panel-btn');
    const locateBtn = document.getElementById('locate-btn');

    // --- INISIALISASI PETA ---
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    let currentMarker;

    // --- FITUR PENCARIAN & PANEL HASIL ---
    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const query = searchInput.value;
        if (!query) return;

        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`);
        const data = await response.json();

        displaySearchResults(data);
    });

    function displaySearchResults(results) {
        resultsList.innerHTML = ''; // Hapus hasil lama

        if (results.length === 0) {
            resultsList.innerHTML = '<li class="p-3 text-muted">Tidak ada hasil ditemukan.</li>';
        } else {
            results.forEach(result => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <h6>${result.display_name.split(',')[0]}</h6>
                    <p>${result.display_name}</p>
                `;
                li.addEventListener('click', () => {
                    const lat = parseFloat(result.lat);
                    const lon = parseFloat(result.lon);
                    flyToLocation(lat, lon, result.display_name);
                    closeResultsPanel();
                });
                resultsList.appendChild(li);
            });
        }
        openResultsPanel();
    }

    function flyToLocation(lat, lon, name) {
        map.flyTo([lat, lon], 16, {
            duration: 1.5
        });
        if (currentMarker) {
            map.removeLayer(currentMarker);
        }
        currentMarker = L.marker([lat, lon]).addTo(map)
            .bindPopup(`<h6>${name.split(',')[0]}</h6><p>${name}</p>`)
            .openPopup();
    }

    // --- KONTROL PANEL ---
    function openResultsPanel() {
        resultsPanel.classList.add('active');
    }

    function closeResultsPanel() {
        resultsPanel.classList.remove('active');
    }

    closePanelBtn.addEventListener('click', closeResultsPanel);

    // --- FITUR HAPUS PENCARIAN ---
    searchInput.addEventListener('input', () => {
        if (searchInput.value) {
            clearSearchBtn.classList.remove('hidden');
        } else {
            clearSearchBtn.classList.add('hidden');
            closeResultsPanel(); // Tutup panel jika input kosong
        }
    });

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearSearchBtn.classList.add('hidden');
        closeResultsPanel();
        searchInput.focus();
    });

    // --- FITUR TAMBAH MARKER DENGAN KLIK ---
    map.on('click', (e) => {
        const lat = e.latlng.lat;
        const lon = e.latlng.lng;

        if (currentMarker) {
            map.removeLayer(currentMarker);
        }
        currentMarker = L.marker([lat, lon]).addTo(map)
            .bindPopup(`<h6>Lokasi Kustom</h6><p>Lat: ${lat.toFixed(5)}<br>Lon: ${lon.toFixed(5)}</p>`)
            .openPopup();
    });

    // --- FITUR DETEKSI LOKASI SAAT INI ---
    locateBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            locateBtn.innerHTML = '<div class="spinner-border spinner-border-sm" role="status"></div>';
            navigator.geolocation.getCurrentPosition((position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                flyToLocation(lat, lon, 'Lokasi Anda Saat Ini');
                locateBtn.innerHTML = '<i class="bi bi-crosshair"></i>';
            }, () => {
                alert('Tidak dapat mendapatkan lokasi Anda. Pastikan Anda telah memberikan izin.');
                locateBtn.innerHTML = '<i class="bi bi-crosshair"></i>';
            });
        } else {
            alert('Browser Anda tidak mendukung Geolocation.');
        }
    });

});