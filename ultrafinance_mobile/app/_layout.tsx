import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useDatabase } from '@/hooks/useDatabase';
import { ActivityIndicator, View, StyleSheet, Text } from 'react-native';
import { Colors } from '@/constants/Colors';

export default function RootLayout() {
  const { isReady, error } = useDatabase();

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: Colors.expense, fontSize: 16 }}>
          Error al iniciar la base de datos
        </Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="transaction/add"
          options={{
            presentation: 'modal',
            title: 'Nueva transacción',
            headerTintColor: Colors.primary,
          }}
        />
        <Stack.Screen
          name="transaction/[id]"
          options={{
            presentation: 'modal',
            title: 'Detalle',
            headerTintColor: Colors.primary,
          }}
        />
        <Stack.Screen
          name="categories/index"
          options={{
            presentation: 'modal',
            title: 'Categorías',
            headerTintColor: Colors.primary,
          }}
        />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});
