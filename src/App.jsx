import { useState, useEffect } from "react";
import "./App.css";
import LiveTracking from "./LiveTracking";

function App() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [phone, setPhone] = useState("");
  const [locationError, setLocationError] = useState("");
  const [countdown, setCountdown] = useState();

  // Auto-refresh effect
  useEffect(() => {
    // Initialize countdown to 60 seconds (1 minute)
    setCountdown(60);
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          window.location.reload();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  const handleRedirectToGoogleMaps = () => {
    if (source && destination) {
      const googleMapsUrl = `https://www.google.com/maps/dir/${encodeURIComponent(
        source
      )}/${encodeURIComponent(destination)}`;
      window.open(googleMapsUrl, "_blank");
    } else {
      alert("Please enter both source and destination locations");
    }
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser");
      return;
    }
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setSource(`${latitude},${longitude}`);
        setLocationError("");
      },
      (error) => {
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
        setLocationError(msg);
      },
      { enableHighAccuracy: true, timeout: 60000, maximumAge: 0 }
    );
  };

  // Phone sharing helpers
  const normalizePhone = (input) => input.replace(/[^\d]/g, "");

  // Share directions only (requires source + destination)
  const composeDirectionsMessage = () => {
    if (!source || !destination) return "";
    const dirUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      source
    )}&destination=${encodeURIComponent(destination)}`;
    return `Directions: ${dirUrl}`;
  };

  const shareDirectionsWhatsApp = () => {
    const digits = normalizePhone(phone);
    if (!digits) {
      alert("Enter a valid mobile number with country code");
      return;
    }
    const msg = composeDirectionsMessage();
    if (!msg) {
      alert("Enter source and destination first");
      return;
    }
    const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, "_blank");
  };

  const shareDirectionsSMS = () => {
    const digits = normalizePhone(phone);
    if (!digits) {
      alert("Enter a valid mobile number");
      return;
    }
    const msg = composeDirectionsMessage();
    if (!msg) {
      alert("Enter source and destination first");
      return;
    }
    const smsUrl = `sms:${digits}?body=${encodeURIComponent(msg)}`;
    window.location.href = smsUrl;
  };

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <h1> Route Tracker</h1>
        <div className="refresh-countdown">Page refreshes in {countdown}s</div>
        <div className="form-container">
          <div className="input-group">
            <label htmlFor="source">Source Location</label>
            <input
              type="text"
              id="source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Enter starting location"
              className="location-input"
            />
            <div className="input-actions">
              <button
                type="button"
                onClick={requestLocation}
                className="use-location-button"
              >
                Use My Location
              </button>
            </div>
            {locationError && (
              <div className="error-message">⚠️ {locationError}</div>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="destination">Destination Location</label>
            <input
              type="text"
              id="destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Enter destination location"
              className="location-input"
            />
          </div>

          <div className="button-group">
            <button
              onClick={handleRedirectToGoogleMaps}
              className="redirect-button"
              disabled={!source || !destination}
            >
              Get Directions on Google Maps
            </button>
          </div>

          { <LiveTracking phone={phone} setPhone={setPhone} />
           }
        </div>
      </div>
    </div>
  );
}

export default App;
