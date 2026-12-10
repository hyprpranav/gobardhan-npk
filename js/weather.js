/**
 * GoBARDHAN — Automatic Location & Weather Service (Zero localStorage)
 * Location preferences are loaded from and saved to the user's Firebase profile.
 */

const WeatherService = (() => {
  let _cachedWeather = null;
  let _activeLocation = null;

  const PRESET_LOCATIONS = [
    { name: "Coimbatore, Tamil Nadu", zone: "Western Zone", lat: 11.0168, lon: 76.9558 },
    { name: "Thanjavur, Tamil Nadu", zone: "Cauvery Delta", lat: 10.7870, lon: 79.1378 },
    { name: "Erode, Tamil Nadu", zone: "Western Zone", lat: 11.3410, lon: 77.7172 },
    { name: "Madurai, Tamil Nadu", zone: "Southern Zone", lat: 9.9252, lon: 78.1198 },
    { name: "Tiruchirappalli, Tamil Nadu", zone: "Cauvery Delta", lat: 10.7905, lon: 78.7047 },
    { name: "Salem, Tamil Nadu", zone: "North-Western Zone", lat: 11.6643, lon: 78.1460 },
    { name: "Chennai, Tamil Nadu", zone: "North-Eastern Zone", lat: 13.0827, lon: 80.2707 },
    { name: "Virudhunagar, Tamil Nadu", zone: "Southern Zone", lat: 9.5680, lon: 77.9624 }
  ];

  function wmoToCondition(code) {
    if (code === 0) return { label: "Clear Sky", icon: "☀️" };
    if ([1, 2, 3].includes(code)) return { label: "Partly Cloudy", icon: "⛅" };
    if ([45, 48].includes(code)) return { label: "Fog / Mist", icon: "🌫️" };
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { label: "Rain", icon: "🌧️" };
    if ([95, 96, 99].includes(code)) return { label: "Thunderstorm", icon: "⛈️" };
    return { label: "Cloudy", icon: "☁️" };
  }

  function getSavedLocation() {
    if (_activeLocation) return _activeLocation;
    const sess = window.Auth?.getSession?.() || {};
    if (sess.locationCoords?.lat && sess.locationCoords?.lon) {
      return {
        name: sess.location || "Saved Location",
        lat: Number(sess.locationCoords.lat),
        lon: Number(sess.locationCoords.lon),
        zone: sess.locationCoords.zone || "Tamil Nadu"
      };
    }
    return window.CONFIG?.DEFAULT_LOCATION || PRESET_LOCATIONS[0];
  }

  async function setLocation(loc) {
    if (!loc || typeof loc.lat !== "number" || typeof loc.lon !== "number") return;
    _activeLocation = loc;
    _cachedWeather = null;
    window._userLocation = loc;
    if (window.Auth?.isLoggedIn?.()) {
      await window.Auth.updateProfile({
        location: loc.name,
        locationCoords: { lat: loc.lat, lon: loc.lon, zone: loc.zone || "Tamil Nadu" }
      }).catch(() => {});
    }
  }

  async function geocodeIndianPlace(districtName, stateName) {
    const q = (districtName || stateName || "").trim();
    if (!q) return null;
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const hits = (data.results || []).filter((r) => r.country_code === "IN");
      const pick = hits[0] || (data.results || [])[0];
      if (!pick) return null;
      return {
        lat: Number(pick.latitude.toFixed(4)),
        lon: Number(pick.longitude.toFixed(4)),
        zone: stateName || pick.admin1 || "India"
      };
    } catch {
      return null;
    }
  }

  function detectBrowserLocation() {
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) {
        reject(new Error("Geolocation not supported."));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lon = Number(pos.coords.longitude.toFixed(4));
          let name = `${lat}, ${lon}`;
          let state = "";
          let district = "";
          try {
            const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=en`);
            if (geoRes.ok) {
              const g = await geoRes.json();
              const a = g.address || {};
              const matched = window.matchIndianLocation?.(a.state, [
                a.state_district, a.county, a.city, a.town, a.suburb
              ]);
              if (matched?.stateEn) {
                state = matched.stateEn;
                district = matched.districtEn || "";
                name = district ? `${district}, ${state}` : state;
              } else {
                const city = a.state_district || a.city || a.town || a.village || a.county;
                if (city) name = a.state ? `${city}, ${a.state}` : city;
              }
            }
          } catch { /* fallback */ }
          const loc = { name, lat, lon, zone: state || "GPS Location", state, district };
          if (window.Auth?.isLoggedIn?.()) {
            const profPatch = {
              location: loc.name,
              locationCoords: { lat, lon, zone: loc.zone }
            };
            if (state) profPatch.state = state;
            if (district) profPatch.district = district;
            await window.Auth.updateProfile(profPatch).catch(() => {});
          }
          _activeLocation = loc;
          _cachedWeather = null;
          window._userLocation = loc;
          resolve(loc);
        },
        (err) => reject(err),
        { timeout: 8000, maximumAge: 300000 }
      );
    });
  }

  async function getWeather(forceRefresh = false) {
    let loc = getSavedLocation();
    const sess = window.Auth?.getSession?.() || {};
    if (!_activeLocation && !sess.locationCoords?.lat && (sess.district || sess.location)) {
      const geo = await geocodeIndianPlace(sess.district || sess.location.split(",")[0], sess.state || "");
      if (geo) {
        loc = {
          name: sess.location || `${sess.district}, ${sess.state}`,
          lat: geo.lat,
          lon: geo.lon,
          zone: geo.zone
        };
        _activeLocation = loc;
        if (window.Auth?.isLoggedIn?.()) {
          window.Auth.updateProfile({ locationCoords: geo }).catch(() => {});
        }
      }
    }
    window._userLocation = loc;

    if (!forceRefresh && _cachedWeather &&
        Date.now() - _cachedWeather.fetchedAt < 900000 &&
        _cachedWeather.location?.lat === loc.lat &&
        _cachedWeather.location?.lon === loc.lon) {
      return _cachedWeather;
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code` +
      `&past_days=14&forecast_days=5&timezone=Asia%2FKolkata`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather unavailable");
    const raw = await res.json();
    const cur = raw.current || {};
    const cond = wmoToCondition(cur.weather_code);

    const daily = (raw.daily?.time || []).map((date, idx) => ({
      date,
      tempMax: raw.daily.temperature_2m_max?.[idx] ?? null,
      tempMin: raw.daily.temperature_2m_min?.[idx] ?? null,
      rain: raw.daily.precipitation_sum?.[idx] ?? 0,
      condition: wmoToCondition(raw.daily.weather_code?.[idx])
    }));

    _cachedWeather = {
      fetchedAt: Date.now(),
      location: loc,
      current: {
        temperature: cur.temperature_2m ?? null,
        humidity: cur.relative_humidity_2m ?? null,
        rain: cur.precipitation ?? 0,
        windSpeed: cur.wind_speed_10m ?? null,
        condition: cond.label,
        icon: cond.icon
      },
      daily
    };
    window._weatherData = _cachedWeather;
    return _cachedWeather;
  }

  return {
    PRESET_LOCATIONS,
    getSavedLocation,
    setLocation,
    geocodeIndianPlace,
    detectBrowserLocation,
    getWeather
  };
})();

window.WeatherService = WeatherService;
