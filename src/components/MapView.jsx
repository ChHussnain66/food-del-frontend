import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, Polyline, useMap, useMapEvents } from 'react-leaflet';
import { DEFAULT_CENTER } from '../config';

function ClickHandler({ onClick }) {
  useMapEvents({ click: (e) => onClick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

// Keeps a moving point (the rider) in view
function Follow({ point }) {
  const map = useMap();
  useEffect(() => {
    if (point && !map.getBounds().contains([point.lat, point.lng])) map.panTo([point.lat, point.lng]);
  }, [point?.lat, point?.lng]);
  return null;
}

// Zooms the map to a point (e.g. an address found by search)
function FlyTo({ point }) {
  const map = useMap();
  useEffect(() => {
    if (point) map.flyTo([point.lat, point.lng], 16);
  }, [point?.lat, point?.lng]);
  return null;
}

/**
 * Simple OpenStreetMap map.
 * markers: [{ key, lat, lng, color, label }]
 * onClick: optional, called with { lat, lng } when the map is clicked
 * follow:  optional point to keep visible (e.g. the rider)
 * focus:   optional point to zoom to (e.g. a searched address)
 */
export default function MapView({ markers = [], onClick, follow, focus, center, height = 340 }) {
  const first = markers.find((m) => m && m.lat != null);
  const start = center || (first ? [first.lat, first.lng] : DEFAULT_CENTER);

  return (
    <MapContainer center={start} zoom={13} style={{ height, width: '100%' }} className="map">
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {onClick && <ClickHandler onClick={onClick} />}
      {follow && <Follow point={follow} />}
      {focus && <FlyTo point={focus} />}
      {markers.length > 1 && (
        <Polyline
          positions={markers.filter((m) => m && m.lat != null).map((m) => [m.lat, m.lng])}
          pathOptions={{ color: '#999', dashArray: '6', weight: 2 }}
        />
      )}
      {markers
        .filter((m) => m && m.lat != null)
        .map((m) => (
          <CircleMarker
            key={m.key}
            center={[m.lat, m.lng]}
            radius={10}
            pathOptions={{ color: 'white', weight: 2, fillColor: m.color, fillOpacity: 1 }}
          >
            <Tooltip permanent direction="top" offset={[0, -10]}>{m.label}</Tooltip>
          </CircleMarker>
        ))}
    </MapContainer>
  );
}
