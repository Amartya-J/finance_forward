import React from "react";
import { Text, View } from "../../core/appearance";
import { Row } from "../../core/domain";
export default function ResourceMap({ rows }: { rows: Row[] }) {
  return (
    <View style={{ padding: 20, backgroundColor: "#E8F2DD", borderRadius: 20 }}>
      <Text>📍 {rows.map((r) => r.address || r.location).join(" · ")}</Text>
      <Text>
        Interactive maps in the iOS / Android app · Mapas en la app móvil
      </Text>
    </View>
  );
}
