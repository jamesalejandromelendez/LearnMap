import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function ProgressBar({ progress = 0, trackColor = '#E6E8F7', fillColor = '#5B57FF' }) {
  return (
    <View style={[styles.track, { backgroundColor: trackColor }]}>
      <View style={[styles.fill, { width: `${progress}%`, backgroundColor: fillColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 4,
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
