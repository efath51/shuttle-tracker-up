import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

const API_URL = 'http://<YOUR_COMPUTER_IP_ADDRESS>:3000/location';

export default function MapScreen() {
  const [shuttleData, setShuttleData] = useState(null);
  const [error, setError] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        setShuttleData(data);
        setError(null);

        // Animate map to new location
        if (data.latitude && mapRef.current) {
          mapRef.current.animateToRegion({
            latitude: data.latitude,
            longitude: data.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }, 1000);
        }
      } catch (err) {
        setError('Failed to fetch shuttle location. Is the server running?');
        console.error(err);
      }
    };

    fetchLocation(); // Fetch immediately on load
    const interval = setInterval(fetchLocation, 5000); // Poll every 5 seconds

    return () => clearInterval(interval); // Cleanup on component unmount
  }, []);

  return (
    <View style={styles.container}>
      {shuttleData?.latitude ? (
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={{
            latitude: shuttleData.latitude,
            longitude: shuttleData.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
        >
          <Marker
            coordinate={{
              latitude: shuttleData.latitude,
              longitude: shuttleData.longitude,
            }}
            title="Shuttle"
            description="Current Location"
          />
        </MapView>
      ) : (
        <Text style={styles.loadingText}>Waiting for shuttle location...</Text>
      )}

      <View style={styles.messageContainer}>
        <Text style={styles.messageTitle}>Driver's Message:</Text>
        <Text style={styles.messageText}>
          {shuttleData?.message || 'No updates.'}
        </Text>
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  loadingText: { flex: 1, textAlign: 'center', textAlignVertical: 'center' },
  messageContainer: {
    position: 'absolute',
    bottom: 20,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 15,
    borderRadius: 10,
    elevation: 4,
  },
  messageTitle: { fontWeight: 'bold', fontSize: 16, marginBottom: 5 },
  messageText: { fontSize: 14 },
  errorText: { color: 'red', textAlign: 'center', padding: 10 },
});