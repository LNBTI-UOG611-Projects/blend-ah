import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  name: string;
  imageUrl?: string | null;
  size?: number;
};

/** Profile photo, or the first letter of the name if there is no (working) photo. */
export default function Avatar({ name, imageUrl, size = 52 }: Props) {
  const [failed, setFailed] = useState(false);

  // Try again whenever the URL changes
  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  const circle = { width: size, height: size, borderRadius: size / 2 };

  if (imageUrl && !failed) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={[styles.image, circle]}
        onError={() => setFailed(true)}
      />
    );
  }

  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return (
    <View style={[styles.fallback, circle]}>
      <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: '#E9E7F5' },
  fallback: { backgroundColor: '#4F46E5', justifyContent: 'center', alignItems: 'center' },
  initial: { color: '#FFF', fontWeight: '700' },
});
