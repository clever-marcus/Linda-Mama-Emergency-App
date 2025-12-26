// src/navigation/AppNavigator.js

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import your screens
import HomeScreen from '../screens/HomeScreen';
import EmergencyScreen from '../screens/EmergencyScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HospitalListScreen from '../screens/HospitalListScreen';
import ContractionTimer from '../screens/ContractionTimer';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false, // Default: hide header on all screens
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        
        <Stack.Screen name="Emergency" component={EmergencyScreen} />
        
        <Stack.Screen 
          name="Profile" 
          component={ProfileScreen}
          options={{ headerShown: true, title: 'My Profile' }} // Only show header here if needed
        />

        <Stack.Screen name="ContractionTimer" component={ContractionTimer} />
        
        <Stack.Screen 
          name="Hospitals" 
          component={HospitalListScreen}
          options={{ headerShown: true, title: 'Nearby Hospitals' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;