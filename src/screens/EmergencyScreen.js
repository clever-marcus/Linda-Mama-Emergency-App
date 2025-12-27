// src/screens/EmergencyScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import * as SecureStore from 'expo-secure-store';
import { COLORS } from '../constants/colors';
import healthFacilities from "../data/healthFacilities.json";
import { MaterialIcons } from '@expo/vector-icons';

const EmergencyScreen = ({ navigation }) => {
  const [location, setLocation] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const mapRef = useRef(null);

  // Haversine formula to calculate distance in km
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(1);
  };

 useEffect(() => {
  (async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Location permission denied. Please enable in settings.');
        setLoading(false);
        return;
      }

      // Get location with timeout
      let currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeout: 15000, // 15 sec max
      });

      // Critical safety check
      if (!currentLocation?.coords?.latitude || !currentLocation?.coords?.longitude) {
        throw new Error('Invalid or missing location coordinates');
      }

      setLocation(currentLocation.coords);

      // Safe facility processing
      const facilitiesWithDistance = healthFacilities
        .filter(f => typeof f.lat === 'number' && typeof f.lng === 'number') // Skip bad data
        .map(f => {
          try {
            const dist = getDistance(
              currentLocation.coords.latitude,
              currentLocation.coords.longitude,
              f.lat,
              f.lng
            );
            return {
              name: f.name,
              vicinity: f.type + " • " + f.county,
              geometry: { location: { lat: f.lat, lng: f.lng } },
              distance: parseFloat(dist),
              international_phone_number: f.phone || null
            };
          } catch {
            return null; // Skip this facility if error
          }
        })
        .filter(Boolean)
        .sort((a, b) => a.distance - b.distance)
        .filter(f => f.distance <= 200)
        .slice(0, 10);

      setHospitals(facilitiesWithDistance);

      if (facilitiesWithDistance.length === 0) {
        setErrorMsg('No facilities found within 200km.');
      } else {
        // Safe map fit with delay
        setTimeout(() => {
          if (mapRef.current) {
            const coords = [
              { latitude: currentLocation.coords.latitude, longitude: currentLocation.coords.longitude },
              ...facilitiesWithDistance.map(h => ({
                latitude: h.geometry.location.lat,
                longitude: h.geometry.location.lng
              }))
            ];
            mapRef.current.fitToCoordinates(coords, {
              edgePadding: { top: 100, right: 100, bottom: 300, left: 100 },
              animated: true,
            });
          }
        }, 1500);
      }
    } catch (error) {
      console.error('Location fetch failed:', error);
      setErrorMsg('Failed to load location: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  })();
}, []);

  const focusOnHospital = (hospital) => {
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: hospital.geometry.location.lat,
        longitude: hospital.geometry.location.lng,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      }, 1000);
    }
  };

  const callHospital = (phone) => {
    if (phone) {
      Linking.openURL(`tel:${phone.replace(/[^0-9+]/g, '')}`);
    }
  };

  const openMapsDirections = (lat, lng) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
    Linking.openURL(url);
  };

  const shareLocationLink = () => {
    const url = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
    Linking.openURL(url);
  };

  const sendEmergencySMS = async () => {
    try {
      const isAvailable = await SMS.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('SMS Not Available', 'Please check your messaging app or SIM card.');
        return;
      }
      const userName = (await SecureStore.getItemAsync('userName')) || 'A pregnant mother';
      const weeks = (await SecureStore.getItemAsync('weeksPregnant')) || 'late-stage';
      const c1 = await SecureStore.getItemAsync('contact1');
      const c2 = await SecureStore.getItemAsync('contact2');
      const c3 = await SecureStore.getItemAsync('contact3');
      const contacts = [c1, c2, c3].filter(Boolean);
      if (contacts.length === 0) {
        Alert.alert('No Contacts', 'Please add emergency contacts in Profile first.');
        return;
      }
      const nearestHospital = hospitals[0]?.name || 'nearest hospital';
      const message = `🚨 EMERGENCY 🚨\n${userName} (${weeks} weeks pregnant) is in labor!\nWater may have broken.\nCurrent Location: https://maps.google.com/?q=${location.latitude},${location.longitude}\nHeading to: ${nearestHospital}\nPlease come urgently!`;
      await SMS.sendSMSAsync(contacts, message);
      Alert.alert('Success', 'SMS app opened — just tap Send!');
    } catch (error) {
      Alert.alert('Error', 'Could not open SMS');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Finding your location and hospitals...</Text>
      </SafeAreaView>
    );
  }

  if (errorMsg) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>{errorMsg}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Single Big ScrollView for Entire Page */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Emergency Activated</Text>
          <Text style={styles.subtitle}>Mama Salama is with you • Stay calm</Text>
        </View>

        {/* Guidance — Prominent at Top */}
        <View style={styles.guidanceBox}>
          <Text style={styles.guidanceTitle}>🌿 What to Do Right Now</Text>
          <Text style={styles.guidanceItem}>• Lie on your left side</Text>
          <Text style={styles.guidanceItem}>• Breathe slowly and deeply</Text>
          <Text style={styles.guidanceItem}>• Time your contractions</Text>
          <Text style={styles.guidanceItem}>• Prepare clean towels & warm water</Text>

          {/* Contraction Timer Button */}
          <TouchableOpacity
            style={styles.timerButton}
            onPress={() => navigation.navigate('ContractionTimer')}
          >
            <Text style={styles.timerText}>Start Contraction Timer</Text>
          </TouchableOpacity>
        </View>

        {/* Map */}
        <MapView
          ref={mapRef}
          provider="google"
          style={styles.map}
          showsUserLocation={true}
          followsUserLocation={true}
          initialRegion={location ? {
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.3,
            longitudeDelta: 0.3,
          } : {
            latitude: 0,
            longitude: 0,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1
          }}
        >
          {hospitals.map((hospital, index) => (
            <Marker
              key={index}
              coordinate={{
                latitude: hospital.geometry.location.lat,
                longitude: hospital.geometry.location.lng,
              }}
            >
              <View style={styles.customMarker}>
                <Text style={styles.markerText}>{index + 1}</Text>
              </View>
              <Callout onPress={() => openMapsDirections(hospital.geometry.location.lat, hospital.geometry.location.lng)}>
                <View style={styles.calloutView}>
                  <Text style={styles.calloutTitle}>{hospital.name}</Text>
                  <Text style={styles.calloutDistance}>~{hospital.distance} km away</Text>
                  <Text style={styles.calloutAction}>Tap for Directions →</Text>
                </View>
              </Callout>
            </Marker>
          ))}
        </MapView>

        {/* Hospital List */}
        <View style={styles.listContainer}>
          <Text style={styles.sectionTitle}>Nearest Hospitals</Text>
          {hospitals.map((hospital, index) => (
            <TouchableOpacity key={index} onPress={() => focusOnHospital(hospital)}>
              <View style={styles.hospitalCard}>
                {/* Improved Header Row */}
                <View style={styles.hospitalHeader}>
                  <View style={styles.numberBadge}>
                    <Text style={styles.numberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.hospitalInfo}>
                    <Text style={styles.hospitalName} numberOfLines={2}>
                      {hospital.name}
                    </Text>
                    <Text style={styles.hospitalAddress} numberOfLines={2}>
                      {hospital.vicinity}
                    </Text>
                    <Text style={styles.distanceText}>~{hospital.distance} km away</Text>
                  </View>
                </View>
                {/* Actions */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.directionsBtn}
                    onPress={() => openMapsDirections(hospital.geometry.location.lat, hospital.geometry.location.lng)}
                  >
                    <Text style={styles.directionsText}>Get Directions →</Text>
                  </TouchableOpacity>
                  {hospital.international_phone_number && (
                    <TouchableOpacity
                      style={styles.callBtn}
                      onPress={() => callHospital(hospital.international_phone_number)}
                    >
                      <Text style={styles.callText}>📞 Call</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Fixed Bottom Bar with Icons + Labels Below */}
      <View style={styles.bottomBar}>
        {/* Share Location */}
        <TouchableOpacity style={styles.iconButton} onPress={shareLocationLink}>
          <MaterialIcons name="location-on" size={36} color="red" />
          <Text style={styles.iconLabel}>Share Location</Text>
        </TouchableOpacity>

        {/* Send Alert */}
        <TouchableOpacity style={styles.iconButtonAlert} onPress={sendEmergencySMS}>
          <MaterialIcons name="emergency" size={36} color="red" />
          <Text style={styles.iconLabel}>Send Alert</Text>
        </TouchableOpacity>

        {/* Call Ambulance */}
        <TouchableOpacity style={styles.iconButtonAmbulance} onPress={() => Linking.openURL('tel:112')}>
          <MaterialIcons name="local-hospital" size={36} color="red" />
          <Text style={styles.iconLabel}>Call 112</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
 listContainer: {
  paddingHorizontal: 15,
  paddingTop: 10,
 },
 header: {
  paddingVertical: 20,
  paddingHorizontal: 15,
  alignItems: 'center',
  borderBottomWidth: 1,
  borderColor: '#eee',
 },
 title: { fontSize: 26, fontWeight: 'bold', color: COLORS.primary },
 subtitle: { fontSize: 16, color: '#555', marginTop: 6 },
 timerButton: {
  backgroundColor: '#4CAF50',
  paddingVertical: 16,
  paddingHorizontal: 32,
  borderRadius: 12,
  marginTop: 20,
  alignSelf: 'center',
  elevation: 4,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.25,
  shadowRadius: 4,
 },
 timerText: {
  color: '#fff',
  fontSize: 15,
  fontWeight: 'bold',
  textAlign: 'center',
 },
 guidanceBox: {
  backgroundColor: '#e8f5e9',
  margin: 8,
  marginBottom: 8,
  padding: 13,
  borderRadius: 16,
  borderLeftWidth: 6,
  borderLeftColor: '#2e7d32',
 },
 guidanceTitle: { fontSize: 19, fontWeight: 'bold', color: '#2e7d32', marginBottom: 12 },
 guidanceItem: { fontSize: 16, lineHeight: 22, color: '#1b5e20' },
 map: { width: '100%', height: 240 },
 scrollContent: { flex: 1, paddingHorizontal: 15 },
 sectionTitle: { fontSize: 21, fontWeight: 'bold', color: COLORS.primary, marginVertical: 15 },
 hospitalCard: {
  backgroundColor: '#f9f9f9',
  padding: 16,
  borderRadius: 14,
  marginBottom: 14,
  elevation: 3,
 },
 hospitalHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
 numberBadge: {
  backgroundColor: COLORS.primary,
  width: 44,
  height: 44,
  borderRadius: 22,
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 16,
 },
 numberText: { color: '#fff', fontWeight: 'bold', fontSize: 19 },
 hospitalInfo: { flex: 1, justifyContent: 'center' },
 hospitalName: { fontSize: 17.5, fontWeight: 'bold', color: '#333', flexShrink: 1 },
 hospitalAddress: { color: '#666', marginVertical: 3, fontSize: 14.5, flexShrink: 1 },
 distanceText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 15},
 actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
 directionsBtn: {
  backgroundColor: '#f0f0f0',
  paddingHorizontal: 16,
  paddingVertical: 10,
  borderRadius: 10,
 },
 directionsText: { color: COLORS.primary, fontSize: 16, fontWeight: 'bold' },
 callBtn: {
  backgroundColor: '#e8f5e9',
  paddingHorizontal: 16,
  paddingVertical: 10,
  borderRadius: 10,
 },
 callText: { color: '#2e7d32', fontSize: 15, fontWeight: 'bold' },
 customMarker: {
  backgroundColor: COLORS.primary,
  width: 36,
  height: 36,
  borderRadius: 18,
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 3,
  borderColor: '#fff',
  elevation: 6,
 },
 markerText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
 calloutView: { width: 220, padding: 12 },
 calloutTitle: { fontWeight: 'bold', fontSize: 16 },
 calloutDistance: { color: '#666', marginVertical: 4 },
 calloutAction: { color: COLORS.primary, fontWeight: 'bold', marginTop: 6 },
 bottomBar: {
  flexDirection: 'row',
  padding: 18,
  paddingBottom: 47,
  backgroundColor: '#fff',
  borderTopWidth: 1,
  borderColor: '#ddd',
  justifyContent: 'space-between',
 },
 iconButton: {
  
  alignItems: 'center',
 },
 actionText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
 smsButton: {
  backgroundColor: '#2e7d32',
  paddingHorizontal: 18,
  paddingVertical: 14,
  borderRadius: 10,
  flex: 0.5,
  alignItems: 'center',
 },
 ambulanceButton: {
  backgroundColor: '#D32F2F', // Bright red for urgency
  paddingHorizontal: 18,
  paddingVertical: 14,
  borderRadius: 12,
  flex: 0.48,
  alignItems: 'center',
 },

 iconLabel: {
  fontSize: 12,
 
 },
 smsText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
 loadingText: { marginTop: 20, textAlign: 'center', fontSize: 16 },
 errorText: { textAlign: 'center', padding: 40, fontSize: 18, color: 'red' },
});

export default EmergencyScreen;