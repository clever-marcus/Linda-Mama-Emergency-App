// src/screens/ProfileScreen.js

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { COLORS } from '../constants/colors';

const ProfileScreen = () => {
  const [name, setName] = useState('');
  const [weeksPregnant, setWeeksPregnant] = useState('');
  const [contact1, setContact1] = useState('');
  const [contact2, setContact2] = useState('');
  const [contact3, setContact3] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const savedName = await SecureStore.getItemAsync('userName');
      const savedWeeks = await SecureStore.getItemAsync('weeksPregnant');
      const savedC1 = await SecureStore.getItemAsync('contact1');
      const savedC2 = await SecureStore.getItemAsync('contact2');
      const savedC3 = await SecureStore.getItemAsync('contact3');

      if (savedName) setName(savedName);
      if (savedWeeks) setWeeksPregnant(savedWeeks);
      if (savedC1) setContact1(savedC1);
      if (savedC2) setContact2(savedC2);
      if (savedC3) setContact3(savedC3);
    } catch (e) {
      console.log('Error loading profile');
    }
  };

  const saveProfile = async () => {
    try {
      await SecureStore.setItemAsync('userName', name);
      await SecureStore.setItemAsync('weeksPregnant', weeksPregnant);
      await SecureStore.setItemAsync('contact1', contact1);
      await SecureStore.setItemAsync('contact2', contact2);
      await SecureStore.setItemAsync('contact3', contact3);

      Alert.alert('Saved!', 'Your profile has been saved securely on this phone.');
    } catch (e) {
      Alert.alert('Error', 'Could not save profile');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>My Profile</Text>
      <Text style={styles.subtitle}>Fill this once — used only in emergency</Text>

      <Text style={styles.label}>Your Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g., Mary Wambui"
      />

      <Text style={styles.label}>Weeks Pregnant</Text>
      <TextInput
        style={styles.input}
        value={weeksPregnant}
        onChangeText={setWeeksPregnant}
        placeholder="e.g., 38"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Emergency Contact 1 (Required)</Text>
      <TextInput
        style={styles.input}
        value={contact1}
        onChangeText={setContact1}
        placeholder="e.g., +254712345678"
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Emergency Contact 2 (Optional)</Text>
      <TextInput
        style={styles.input}
        value={contact2}
        onChangeText={setContact2}
        placeholder="e.g., +254798765432"
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Emergency Contact 3 (Optional)</Text>
      <TextInput
        style={styles.input}
        value={contact3}
        onChangeText={setContact3}
        placeholder="e.g., mother, friend"
        keyboardType="phone-pad"
      />

      <TouchableOpacity style={styles.saveButton} onPress={saveProfile}>
        <Text style={styles.saveText}>Save Profile</Text>
      </TouchableOpacity>

      <Text style={styles.privacyNote}>
        All data is stored securely on your phone only.{'\n'}
        Never shared or sent anywhere except during emergency SMS.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.primary, textAlign: 'center', marginVertical: 20 },
  subtitle: { textAlign: 'center', color: COLORS.textLight, marginBottom: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 30,
  },
  saveText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  privacyNote: { textAlign: 'center', color: COLORS.textLight, fontStyle: 'italic', marginBottom: 40 },
});

export default ProfileScreen;