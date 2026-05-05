import * as Location from "expo-location";
import React, { useState } from "react";
import {
  Button,
  Dimensions,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, {
  Marker,
  Region,
  UrlTile,
  MapPressEvent,
} from "react-native-maps";

type Coordinates = {
  latitude: number;
  longitude: number;
};

const { height } = Dimensions.get("window");

export default function App() {
  const [location, setLocation] = useState<Coordinates | null>(null);

  // ── Praktikum: ambil lokasi GPS ──────────────────────────────────────────
  const getLocation = async (): Promise<void> => {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      alert("Permission denied! Please allow location access.");
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    });
  };

  // ── Tugas: tap pada peta → pindahkan marker ──────────────────────────────
  const handleMapPress = (e: MapPressEvent) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setLocation({ latitude, longitude });
  };

  // ── Tugas: drag marker selesai → update koordinat ────────────────────────
  const handleMarkerDragEnd = (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setLocation({ latitude, longitude });
  };

  // ── Region peta mengikuti posisi marker ──────────────────────────────────
  const region: Region | undefined = location
    ? {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : undefined;

  return (
    <View style={styles.container}>
      {!location ? (
        // Sebelum lokasi didapat → tampilkan tombol
        <View style={styles.center}>
          <Button title="Get Geo Location" onPress={getLocation} />
        </View>
      ) : (
        <>
          {/* ── Peta OpenStreetMap ── */}
          <MapView
            style={styles.map}
            initialRegion={region}
            onPress={handleMapPress}   // TUGAS: tap peta
          >
            {/* Tile OpenStreetMap */}
            <UrlTile
              urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maximumZ={19}
              flipY={false}
            />

            {/* Marker yang bisa di-drag */}
            <Marker
              coordinate={location}
              title="My Location"
              draggable                          // TUGAS: aktifkan drag
              onDragEnd={handleMarkerDragEnd}    // TUGAS: update saat drag selesai
            />
          </MapView>

          {/* ── Info koordinat + tombol refresh ── */}
          <View style={styles.info}>
            <Text style={styles.label}>📍 Koordinat Saat Ini</Text>
            <Text>Latitude :  {location.latitude.toFixed(6)}</Text>
            <Text>Longitude: {location.longitude.toFixed(6)}</Text>

            <View style={{ marginTop: 12 }}>
              <Button title="🔄 Refresh Location" onPress={getLocation} />
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  map: {
    height: height * 0.65,
    width: "100%",
  },
  info: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  label: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 8,
  },
});