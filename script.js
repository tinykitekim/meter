const form = document.getElementById("route-form");
const startInput = document.getElementById("start-input");
const endInput = document.getElementById("end-input");
const resultCard = document.getElementById("result-card");
const startNameEl = document.getElementById("start-name");
const endNameEl = document.getElementById("end-name");
const distanceValue = document.getElementById("distance-value");
const mapLink = document.getElementById("map-link");
const notice = document.getElementById("notice");

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = false;
}

function hideNotice() {
  notice.hidden = true;
}

function kmBetweenPoints(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function lookupLocation(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&addressdetails=1`;
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("검색 중 오류가 발생했습니다.");
  }

  const results = await response.json();
  return results[0] || null;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideNotice();
  resultCard.hidden = true;
  mapLink.href = "#";

  const startQuery = startInput.value.trim();
  const endQuery = endInput.value.trim();

  if (!startQuery || !endQuery) {
    showNotice("출발지와 도착지를 모두 입력해주세요.");
    return;
  }

  try {
    const [startPlace, endPlace] = await Promise.all([
      lookupLocation(startQuery),
      lookupLocation(endQuery),
    ]);

    if (!startPlace || !endPlace) {
      showNotice("출발지 또는 도착지를 찾을 수 없습니다. 실제 있는 명칭을 입력해주세요.");
      return;
    }

    const startLat = parseFloat(startPlace.lat);
    const startLon = parseFloat(startPlace.lon);
    const endLat = parseFloat(endPlace.lat);
    const endLon = parseFloat(endPlace.lon);
    const distance = kmBetweenPoints(startLat, startLon, endLat, endLon);

    startNameEl.textContent = startPlace.display_name;
    endNameEl.textContent = endPlace.display_name;
    distanceValue.textContent = `${distance.toFixed(2)} km`;
    resultCard.hidden = false;

    const mapUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${startLat}%2C${startLon}%3B${endLat}%2C${endLon}`;
    mapLink.href = mapUrl;
  } catch (error) {
    console.error(error);
    showNotice("검색 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.");
  }
});
