// gps-pointer.js
let userLocationMarker = null;
let userAccuracyCircle = null;

function useMyLocation() {
  if (!navigator.geolocation) {
    showToast('Geolocation is not supported by your browser.');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const accuracy = pos.coords.accuracy;

      map.setView([lat, lng], 16);

      if (userLocationMarker) map.removeLayer(userLocationMarker);
      if (userAccuracyCircle) map.removeLayer(userAccuracyCircle);

      userAccuracyCircle = L.circle([lat, lng], {
        radius: Math.min(accuracy, 150),
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.15,
        weight: 1
      }).addTo(map);

      userLocationMarker = L.circleMarker([lat, lng], {
        radius: 9,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2563eb',
        fillOpacity: 1
      }).addTo(map);

      userLocationMarker.bindPopup(`
        <b>📍 You are here</b><br/>
        <small>${lat.toFixed(5)}, ${lng.toFixed(5)}</small>
      `).openPopup();

      showToast(i18n[state.lang].toastGps);
    },
    () => showToast('Location permission denied or unavailable.'),
    { enableHighAccuracy: true, timeout: 10000 }
  );
}