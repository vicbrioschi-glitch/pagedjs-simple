// map.js with Leaflet (https://leafletjs.com).
// A school appears on the map when it has a "latitude" and a "longitude" in items.json.

import { LeafletMap, TileLayer, Marker, DivIcon, FeatureGroup } from "leaflet";

// Wait for script.js to load the content and, in print preview, to make the pages.
// Paged.js rebuilds the whole page, so the map has to be drawn after that.
await window.contentReady;


// 1. The map goes in the element with id="map" (in index.html)
const map = new LeafletMap("map");


// 2. The background: map images ("tiles") from OpenStreetMap.
//    The attribution (bottom right) is required by OpenStreetMap: keep it.
new TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  minZoom: 3,
  maxZoom: 7,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);


// 3. One marker per school

// Each marker is a <div class="school-marker">: its look is in style.css.
// iconSize: null → the size comes from the CSS too, not from here.
const icon = new DivIcon({ className: "school-marker", iconSize: null });

const response = await fetch("content/items.json");
const items = await response.json();

const markers = [];
const missing = [];

for (const item of items) {
  const latitude = toNumber(item.latitude);
  const longitude = toNumber(item.longitude);

  if (latitude === null || longitude === null) {
    missing.push(item.nomécole); // no coordinates yet: not on the map
    continue;
  }

  const marker = new Marker([latitude, longitude], { icon });
  // the bubble that opens when you click the marker
  marker.bindPopup(`<strong>${item.nomécole}</strong><br>${item.ville}, ${item.pays}`);
  markers.push(marker);
}


// 4. Put the markers on the map, then zoom so that all of them are visible
if (markers.length > 0) {
  const group = new FeatureGroup(markers).addTo(map);
  map.fitBounds(group.getBounds(), { padding: [30, 30] });
} else {
  map.setView([48.85, 2.35], 4); // no school has coordinates yet: show Europe
}

// Right-click → Inspect → Console to see which schools still need coordinates
console.log(`Map: ${markers.length} schools shown, ${missing.length} without coordinates:`, missing);


// Turn a coordinate from items.json into a number. Both ways of writing it work:
//   "52.571984"    → 52.571984
//   "52,51595° N"  → 52.51595   (a comma is fine, and S or W makes it negative)
//   ""             → null       (empty: no coordinate)
function toNumber(value) {
  const text = String(value ?? "").trim();
  const number = parseFloat(text.replace(",", "."));
  if (Number.isNaN(number)) return null;
  if (/[SW]$/i.test(text)) return -Math.abs(number); // south and west are negative
  return number;
}
