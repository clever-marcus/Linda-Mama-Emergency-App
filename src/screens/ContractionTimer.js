import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ContractionTimer = ({ navigation }) => {
  const [isContracting, setIsContracting] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [contractions, setContractions] = useState([]); // Array of {start, end, duration}
  const [currentDuration, setCurrentDuration] = useState(0);

  // Timer for live duration
  useEffect(() => {
    let interval;
    if (isContracting) {
      interval = setInterval(() => {
        setCurrentDuration(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isContracting, startTime]);

  const startContraction = () => {
    setStartTime(Date.now());
    setIsContracting(true);
    setCurrentDuration(0);
  };

  const endContraction = () => {
    if (!startTime) return;
    const endTime = Date.now();
    const duration = Math.floor((endTime - startTime) / 1000); // seconds
    setContractions([...contractions, { start: startTime, end: endTime, duration }]);
    setIsContracting(false);
    setStartTime(null);
  };

  const getFrequency = () => {
    if (contractions.length < 2) return 'Not enough data yet';
    const lastTwo = contractions.slice(-2);
    const interval = Math.floor((lastTwo[1].start - lastTwo[0].start) / 60000); // minutes
    return `Every ~${interval} min`;
  };

  const getAverageDuration = () => {
    if (contractions.length === 0) return '0 sec';
    const total = contractions.reduce((sum, c) => sum + c.duration, 0);
    return `${Math.floor(total / contractions.length)} sec avg`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Contraction Timer</Text>

        {/* Live Status */}
        <View style={styles.statusBox}>
          <Text style={styles.statusText}>
            {isContracting ? 'Contraction in progress...' : 'Ready to start'}
          </Text>
          {isContracting && (
            <Text style={styles.liveDuration}>{currentDuration} seconds</Text>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Frequency</Text>
            <Text style={styles.statValue}>{getFrequency()}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Avg Duration</Text>
            <Text style={styles.statValue}>{getAverageDuration()}</Text>
          </View>
        </View>

        {/* Button */}
        <TouchableOpacity
          style={isContracting ? styles.endButton : styles.startButton}
          onPress={isContracting ? endContraction : startContraction}
        >
          <Text style={styles.buttonText}>
            {isContracting ? 'END Contraction' : 'START Contraction'}
          </Text>
        </TouchableOpacity>

        {/* Contraction History */}
        {contractions.length > 0 && (
          <View style={styles.history}>
            <Text style={styles.historyTitle}>Recent Contractions</Text>
            {contractions.slice(-5).reverse().map((c, i) => (
              <Text key={i} style={styles.historyItem}>
                Duration: {c.duration} sec
              </Text>
            ))}
          </View>
        )}

        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back to Emergency Screen</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 30, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, color: '#2e7d32' },
  statusBox: { alignItems: 'center', marginBottom: 30 },
  statusText: { fontSize: 22, fontWeight: '600', color: '#333' },
  liveDuration: { fontSize: 48, fontWeight: 'bold', color: '#D32F2F', marginTop: 10 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 30 },
  statBox: { alignItems: 'center', backgroundColor: '#f0f8ff', padding: 16, borderRadius: 12, width: '45%' },
  statLabel: { fontSize: 14, color: '#666' },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#2196F3' },
  startButton: { backgroundColor: '#4CAF50', paddingVertical: 20, paddingHorizontal: 60, borderRadius: 50, marginVertical: 20 },
  endButton: { backgroundColor: '#F44336', paddingVertical: 20, paddingHorizontal: 60, borderRadius: 50, marginVertical: 20 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  history: { width: '100%', marginTop: 20 },
  historyTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10 },
  historyItem: { fontSize: 16, color: '#444', marginVertical: 4 },
  backButton: { marginTop: 50, padding: 12, backgroundColor: '#2196F3', borderRadius: 12 },
  backText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default ContractionTimer;