import React from "react";
import MapView, { Marker } from "react-native-maps";
import { Row } from "../../core/domain";
export default function ResourceMap({ rows }: { rows: Row[] }) {
  const valid = rows.filter(
    (r) =>
      Number.isFinite(Number(r.lat)) &&
      Number.isFinite(Number(r.lng)) &&
      r.lat != null &&
      r.lng != null,
  );
  return (
    <MapView
      style={{ height: 240, borderRadius: 20 }}
      initialRegion={{
        latitude: Number(valid[0]?.lat || 30.2672),
        longitude: Number(valid[0]?.lng || -97.7431),
        latitudeDelta: 0.2,
        longitudeDelta: 0.2,
      }}
    >
      {valid.map((r) => (
        <Marker
          key={r.id}
          coordinate={{ latitude: Number(r.lat), longitude: Number(r.lng) }}
          title={r.name || r.title}
          description={r.address || r.location}
        />
      ))}
    </MapView>
  );
}
