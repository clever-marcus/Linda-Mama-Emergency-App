// src/screens/HomeScreen.js

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';

const HomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Pregnant Woman Illustration */}
        <Image
          source={require('../assets/black pregnant.jpg')} // We'll save the image here
          style={styles.illustration}
          resizeMode="contain"
        />

        {/* Title & Subtitle */}
        <Text style={styles.title}>Linda Mama</Text>
        <Text style={styles.subtitle}>Usalama Wakati wa Uzazi</Text>

        {/* Description */}
        <Text style={styles.description}>
          Your emergency companion for safe motherhood.{'\n'}
          Tap the button below only if you are in labor or need urgent help.
        </Text>

        {/* Big Emergency Button */}
        <TouchableOpacity
          style={styles.emergencyButton}
          onPress={() => navigation.navigate('Emergency')}
        >
          <Text style={styles.emergencyText}>EMERGENCY!!</Text>
          <Text style={styles.emergencyTextSmall}>I'm in Labor / Water Broke</Text>
        </TouchableOpacity>

        {/* Bottom Links */}
        <View style={styles.bottomLinks}>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.linkText}>Edit My Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  illustration: {
    width: 280,
    height: 130,
    marginTop: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 20,
    color: COLORS.accent,
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: '600',
  },
  description: {
    fontSize: 17,
    textAlign: 'center',
    color: COLORS.textLight,
    lineHeight: 26,
    paddingHorizontal: 10,
  },
  emergencyButton: {
    backgroundColor: COLORS.primary,
    width: '100%',
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  emergencyText: {
    color: '#FFF',
    fontSize: 34,
    fontWeight: 'bold',
  },
  emergencyTextSmall: {
    color: '#FFF',
    fontSize: 19,
    marginTop: 8,
    fontWeight: '500',
  },
  bottomLinks: {
    marginTop: 25,
    marginBottom: 40,
  },
  linkText: {
    fontSize: 17,
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
});

export default HomeScreen;