import { useState, useEffect } from "react";

function LiveTracking({ phone, setPhone }) {
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [speed, setSpeed] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(null);

  // Function to save location to MongoDB
  const saveLocationToDB = async (latitude, longitude) => {
    console.log('🚀 Attempting to save location:', { latitude, longitude });
    try {
      const response = await fetch('http://localhost:5000/api/location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Live Tracking Location',
          latitude: latitude,
          longitude: longitude,
        }),
      });
      
      console.log('📡 Fetch response status:', response.status);
      if (!response.ok) {
        console.error('❌ Failed to save location to database. Status:', response.status);
      } else {
        console.log('✅ Location saved to database successfully');
      }
    } catch (error) {
      console.error('❌ Error saving location:', error);
    }
  };

  // Live tracking effect
  useEffect(() => {
    let intervalId = null;

    if (isTracking) {
      if (!navigator.geolocation) {
        setTrackingError("Geolocation is not supported by this browser");
      } else {
        const getLocation = () => {
          console.log('🔍 getLocation function called');
          const options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 1000 };
          const handleSuccess = (position) => {
            console.log('📍 Location obtained from browser:', position.coords);
            const { latitude, longitude, accuracy: posAccuracy, speed: posSpeed } = position.coords;
            const newLocation = { latitude, longitude };
            setCurrentLocation(newLocation);
            setAccuracy(Math.round(posAccuracy));
            setSpeed(posSpeed ? Math.round(posSpeed * 3.6) : 0);
            setLastUpdate(new Date());
            console.log('💾 Calling saveLocationToDB with:', { latitude, longitude });
            saveLocationToDB(latitude, longitude);
            setTrackingError("");
            console.log('📍 Location Update:', newLocation);
          };
          const handleError = (error) => {
            console.log('❌ Location error occurred:', error);
            let msg = "";
            switch (error.code) {
              case error.PERMISSION_DENIED:
                msg = "Location access denied by user";
                break;
              case error.POSITION_UNAVAILABLE:
                msg = "Location information unavailable";
                break;
              case error.TIMEOUT:
                msg = "Location request timed out";
                break;
              default:
                msg = "An unknown error occurred";
            }
            console.log('⚠️ Setting tracking error:', msg);
            setTrackingError(msg);
          };
          navigator.geolocation.getCurrentPosition(handleSuccess, handleError, options);
        };

        getLocation(); 
        intervalId = setInterval(getLocation, 60000);
      }
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isTracking]);

  const toggleTracking = () => {
    setIsTracking((prev) => !prev);
    setTrackingError('');
    if (!isTracking) {
      setCurrentLocation(null);
      setSpeed(0);
      setAccuracy(0);
      setLastUpdate(null);
    }
  };

  const formatTime = (date) => {
    return date ? date.toLocaleTimeString() : 'Never';
  };

  // Phone sharing helpers
  const normalizePhone = (input) => input.replace(/[^\d]/g, "");

  // Live location sharing helpers
  const composeLiveLocationMessage = () => {
    if (!currentLocation) return "";
    const { latitude, longitude } = currentLocation;
    const locUrl = `https://www.google.com/maps/?q=${latitude},${longitude}`;
    const parts = [
      `Live location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      `Map: ${locUrl}`,
    ];
    if (isTracking) parts.push('Status: Tracking active');
    if (speed) parts.push(`Speed: ${speed} km/h`);
    if (accuracy) parts.push(`Accuracy: ±${accuracy}m`);
    if (lastUpdate) parts.push(`Updated: ${formatTime(lastUpdate)}`);
    return parts.join(' | ');
  };

  const shareLiveWhatsApp = () => {
    const digits = normalizePhone(phone);
    if (!digits) {
      alert("Enter a valid mobile number with country code");
      return;
    }
    const msg = composeLiveLocationMessage();
    if (!msg) {
      alert("Start tracking to get current location");
      return;
    }
    const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, "_blank");
  };

  const shareLiveWhatsAppAny = () => {
    const msg = composeLiveLocationMessage();
    if (!msg) {
      alert("Start tracking to get current location");
      return;
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, "_blank");
  };

  const shareLiveSMS = () => {
    const digits = normalizePhone(phone);
    if (!digits) {
      alert("Enter a valid mobile number");
      return;
    }
    const msg = composeLiveLocationMessage();
    if (!msg) {
      alert("Start tracking to get current location");
      return;
    }
    const smsUrl = `sms:${digits}?body=${encodeURIComponent(msg)}`;
    window.location.href = smsUrl;
  };

  const copyLiveMessage = () => {
    const msg = composeLiveLocationMessage();
    if (!msg) {
      alert("Start tracking to get current location");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg)
        .then(() => alert("Live location message copied"))
        .catch(() => alert("Copy failed"));
    } else {
      alert("Clipboard not available");
    }
  };

  return (
    <>
      <button
        onClick={toggleTracking}
        className={`tracking-button ${isTracking ? 'tracking-active' : ''}`}
      >
        {isTracking ? '🔴 Stop Tracking' : '📍 Start Live Tracking'}
      </button>

      {isTracking && (
        <div className="tracking-panel">
          <h3>Live Tracking Status</h3>

          {trackingError && (
            <div className="error-message">⚠️ {trackingError}</div>
          )}

          {isTracking && !trackingError && (
            <div className="tracking-status">
              <div className="status-indicator">
                <span className="pulse-dot"></span>
                <span>Tracking Active</span>
              </div>
            </div>
          )}

          {currentLocation && (
            <div className="location-info">
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">📍 Latitude:</span>
                  <span className="info-value">{currentLocation.latitude.toFixed(6)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">📍 Longitude:</span>
                  <span className="info-value">{currentLocation.longitude.toFixed(6)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">🚗 Speed:</span>
                  <span className="info-value">{speed} km/h</span>
                </div>
                <div className="info-item">
                  <span className="info-label">🎯 Accuracy:</span>
                  <span className="info-value">±{accuracy}m</span>
                </div>
                <div className="info-item">
                  <span className="info-label">🕒 Last Update:</span>
                  <span className="info-value">{formatTime(lastUpdate)}</span>
                </div>
              </div>

              <div className="live-map">
                <iframe
                  title="Live Map"
                  width="100%"
                  height="250"
                  style={{ border: 0, borderRadius: '8px' }}
                  loading="lazy"
                  allowFullScreen
                  src={`https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}&z=16&output=embed`}
                ></iframe>
              </div>

              <div className="inline-share">
                <input
                  type="tel"
                  className="inline-phone-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone with country code"
                />
                <button
                  className="share-button"
                  onClick={shareLiveWhatsApp}
                  disabled={!currentLocation}
                >
                  Share WhatsApp
                </button>
                <button
                  className="share-button alt"
                  onClick={shareLiveSMS}
                  disabled={!currentLocation}
                >
                  Share SMS
                </button>
                <button
                  className="share-button"
                  onClick={shareLiveWhatsAppAny}
                  disabled={!currentLocation}
                >
                  WhatsApp (Choose Contact)
                </button>
              </div>
              <div className="share-hint">Shares a live map link and location details.</div>
              <div style={{ marginTop: '0.5rem' }}>
                <button
                  className="copy-button"
                  onClick={copyLiveMessage}
                  disabled={!currentLocation}
                >
                  Copy Live Message
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default LiveTracking;