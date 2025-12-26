import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const HospitalListScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Nearby Hospitals</Text>
      <Text>Finding hospitals close to you...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default HospitalListScreen;