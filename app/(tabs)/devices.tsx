import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Trash2, MapPin, Signal } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useDevices } from '@/contexts/DeviceContext';
import { useRouter } from 'expo-router';

export default function DevicesScreen() {
  const { devices, selectedDevice, selectDevice, removeDevice } = useDevices();
  const router = useRouter();

  const handleDeleteDevice = (deviceId: string, deviceName: string) => {
    Alert.alert(
      'Delete Device',
      `Are you sure you want to remove ${deviceName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removeDevice(deviceId),
        },
      ]
    );
  };

  if (devices.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No Device Added Yet</Text>
        <Text style={styles.emptySubtitle}>Add your first device by scanning its QR code</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {devices.map((device) => (
        <TouchableOpacity
          key={device.id}
          style={[
            styles.deviceCard,
            selectedDevice?.id === device.id && styles.deviceCardSelected,
          ]}
          onPress={() => selectDevice(device.id)}
          activeOpacity={0.7}
        >
          <View style={styles.deviceHeader}>
            <View style={styles.deviceInfo}>
              <Text style={styles.deviceName}>{device.name}</Text>
              <View style={styles.locationRow}>
                <MapPin size={14} color={Colors.gray} />
                <Text style={styles.location}>{device.location}</Text>
              </View>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleDeleteDevice(device.id, device.name)}
              >
                <Trash2 size={20} color={Colors.red} />
              </TouchableOpacity>
            </View>
          </View>

          {device.description && (
            <Text style={styles.description}>{device.description}</Text>
          )}

          <View style={styles.deviceFooter}>
            <View style={styles.statusContainer}>
              <View style={[
                styles.statusDot,
                { backgroundColor: device.status === 'paired' ? Colors.green : Colors.orange }
              ]} />
              <Text style={styles.statusText}>
                {device.status === 'paired' ? 'Online' : 'Offline'}
              </Text>
            </View>
            <View style={styles.signalContainer}>
              <Signal size={16} color={Colors.gray} />
              <Text style={styles.signalText}>{device.signalStrength}%</Text>
            </View>
          </View>

          <View style={styles.metaInfo}>
            <Text style={styles.metaText}>Device ID: {device.deviceId}</Text>
            <Text style={styles.metaText}>
              Last seen: {device.lastSeen ? new Date(device.lastSeen).toLocaleDateString() : 'Never'}
            </Text>
          </View>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push('/(tabs)/scan')}
        activeOpacity={0.8}
      >
        <Text style={styles.addButtonText}>+ Add New Device</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 60,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-SemiBold',
    color: Colors.blue,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  scanButton: {
    backgroundColor: Colors.blue,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 20,
    minWidth: 200,
    alignItems: 'center',
  },
  scanButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  deviceCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  deviceCardSelected: {
    borderColor: Colors.blue,
  },
  deviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    color: Colors.blue,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  location: {
    fontSize: 14,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
    marginBottom: 12,
    lineHeight: 20,
  },
  deviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.light.inputBorder,
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 14,
    color: Colors.blue,
    fontFamily: 'Poppins-SemiBold',
  },
  signalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  signalText: {
    fontSize: 14,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
  },
  metaInfo: {
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
  },
  addButton: {
    backgroundColor: Colors.blue,
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
});