import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  View,
  FlatList,
  Dimensions,
  Text,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInRight, ScaleInCenter } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { useAuth } from '@/context/auth-context';
import { API_URL } from '@/constants/configs';

const { width } = Dimensions.get('window');

const BRAND = {
    primary: '#386641',
    secondary: '#a7c957',
    accent: '#f2e8cf',
    textDark: '#1a1f1b',
    textMid: '#4a5448',
    bg: '#f8faf7',
    white: '#ffffff',
    border: '#e8f0e8',
    danger: '#bc4749',
    blue: '#3498db'
};

type Pickup = {
  _id: string;
  image: string;
  user: { name: string; email: string };
  location: { address: string };
  status: string;
  description?: string;
  createdAt: string;
};

type Worker = { _id: string; name: string; role: string; specialty?: string };
type Vehicle = { _id: string; name: string; registrationNumber: string; type?: string };

export default function OperationsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedPickup, setSelectedPickup] = useState<Pickup | null>(null);
  const [workerId, setWorkerId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
        const [pRes, wRes, vRes] = await Promise.all([
            fetch(`${API_URL}/api/pickups`, { headers: { 'Authorization': `Bearer ${user?.token}` } }),
            fetch(`${API_URL}/api/workers`, { headers: { 'Authorization': `Bearer ${user?.token}` } }),
            fetch(`${API_URL}/api/vehicles`, { headers: { 'Authorization': `Bearer ${user?.token}` } })
        ]);

        const pData = await pRes.json();
        const wData = await wRes.json();
        const vData = await vRes.json();

        if (pRes.ok) {
            setPickups(pData.filter((p: Pickup) => p.status === 'approved' || p.status === 'paid'));
        }
        if (wRes.ok) {
            setWorkers(wData.filter((w: any) => w.status === 'Available'));
        }
        if (vRes.ok) {
            setVehicles(vData.filter((v: any) => v.status === 'Available'));
        }
    } catch (error) {
        console.error(error);
    } finally {
        setLoading(false);
    }
  };

  const handleCreateTask = async () => {
    if (!selectedPickup || !workerId || !vehicleId) {
      Alert.alert('Selection Required', 'Please ensure you have selected a request, a field worker, and a vehicle before dispatching.');
      return;
    }

    setScheduling(true);
    try {
      const res = await fetch(`${API_URL}/api/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          pickupId: selectedPickup._id,
          workerIds: [workerId],
          vehicleId: vehicleId,
          notes: 'Priority dispatch initialized via management operations console.',
        }),
      });

      if (res.ok) {
        Alert.alert('Dispatch Successful', 'Operational task has been created and assigned to the selected field team.');
        setSelectedPickup(null);
        setWorkerId('');
        setVehicleId('');
        fetchData();
      } else {
        const data = await res.json();
        Alert.alert('Dispatch Failed', data.message || 'System was unable to initialize the dispatch task.');
      }
    } catch (error) {
      Alert.alert('Network Error', 'Connection lost while attempting to initialize dispatch.');
    } finally {
      setScheduling(false);
    }
  };

  const currentStep = () => {
    if (!selectedPickup) return 1;
    if (!workerId) return 2;
    if (!vehicleId) return 3;
    return 4;
  };

  const renderPickupItem = ({ item, index }: { item: Pickup, index: number }) => {
    const isSelected = selectedPickup?._id === item._id;
    return (
        <Animated.View entering={FadeInRight.delay(index * 100)}>
            <TouchableOpacity 
                style={[styles.pickupCard, isSelected && styles.selectedPickupCard]}
                onPress={() => setSelectedPickup(item)}
                activeOpacity={0.8}
            >
                <Image source={{ uri: item.image }} style={styles.pickupImage} />
                <View style={styles.pickupInfo}>
                    <Text style={[styles.pickupUser, isSelected && { color: BRAND.primary }]}>{item.user.name}</Text>
                    <Text style={styles.pickupAddress} numberOfLines={1}>{item.location.address}</Text>
                    <View style={styles.statusRowSmall}>
                        <View style={[styles.dot, { backgroundColor: item.status === 'paid' ? '#27ae60' : BRAND.blue }]} />
                        <Text style={styles.statusLabelSmall}>{item.status.toUpperCase()}</Text>
                    </View>
                </View>
                {isSelected && (
                    <Animated.View entering={ScaleInCenter} style={styles.checkWrap}>
                        <Ionicons name="checkmark-circle" size={24} color={BRAND.primary} />
                    </Animated.View>
                )}
            </TouchableOpacity>
        </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient colors={['#e8f1e6', '#f8faf7']} style={StyleSheet.absoluteFillObject} />

      {/* --- Header --- */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={BRAND.textDark} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Fleet Dispatch</Text>
          <Text style={styles.subtitle}>Management Operations Console</Text>
        </View>
        <View style={styles.badge}>
            <Text style={styles.badgeText}>{pickups.length} Pending</Text>
        </View>
      </View>

      {/* --- Progress Steps --- */}
      <View style={styles.progressContainer}>
          {[1, 2, 3].map((step) => (
              <React.Fragment key={step}>
                <View style={[styles.stepCircle, currentStep() >= step && styles.stepCircleActive]}>
                    <Text style={[styles.stepText, currentStep() >= step && styles.stepTextActive]}>{step}</Text>
                </View>
                {step < 3 && <View style={[styles.stepLine, currentStep() > step && styles.stepLineActive]} />}
              </React.Fragment>
          ))}
      </View>

      <ScrollView style={styles.mainScroll} showsVerticalScrollIndicator={false}>
        {/* --- Step 1: Requests --- */}
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>1. Select Field Request</Text>
            {selectedPickup && (
                <TouchableOpacity onPress={() => setSelectedPickup(null)}>
                    <Text style={styles.clearText}>Clear</Text>
                </TouchableOpacity>
            )}
        </View>
        <FlatList
          data={pickups}
          horizontal
          keyExtractor={(item) => item._id}
          renderItem={renderPickupItem}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pickupList}
          ListEmptyComponent={
              loading ? (
                <ActivityIndicator color={BRAND.primary} style={{ marginLeft: 20 }} />
              ) : (
                <View style={styles.emptyRequests}>
                    <Ionicons name="checkmark-done-circle-outline" size={40} color="#ccc" />
                    <Text style={styles.emptyText}>All requests dispatched</Text>
                </View>
              )
          }
        />

        {/* --- Step 2: Workers --- */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>2. Assign Personnel</Text>
                <Text style={styles.subLabel}>{workers.length} Available</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerScroll}>
                {workers.map((w, idx) => {
                    const isSelected = workerId === w._id;
                    return (
                        <TouchableOpacity 
                            key={w._id} 
                            style={[styles.workerCard, isSelected && styles.selectedWorkerCard]}
                            onPress={() => setWorkerId(w._id)}
                            activeOpacity={0.8}
                        >
                            <View style={[styles.workerAvatar, { backgroundColor: isSelected ? BRAND.white : '#e8f0e8' }]}>
                                <Ionicons name="person" size={20} color={isSelected ? BRAND.primary : '#666'} />
                            </View>
                            <View>
                                <Text style={[styles.workerName, isSelected && { color: BRAND.white }]}>{w.name}</Text>
                                <Text style={[styles.workerRole, isSelected && { color: '#eee' }]}>{w.role}</Text>
                            </View>
                            {isSelected && <Ionicons name="radio-button-on" size={18} color={BRAND.white} style={{ marginLeft: 5 }} />}
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </Animated.View>

        {/* --- Step 3: Vehicles --- */}
        <Animated.View entering={FadeInDown.delay(400)} style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>3. Allocate Fleet Vehicle</Text>
            </View>
            <View style={styles.vehicleGrid}>
                {vehicles.map((v, idx) => {
                    const isSelected = vehicleId === v._id;
                    return (
                        <TouchableOpacity 
                            key={v._id} 
                            style={[styles.vehicleItem, isSelected && styles.selectedVehicleItem]}
                            onPress={() => setVehicleId(v._id)}
                            activeOpacity={0.8}
                        >
                            <MaterialCommunityIcons 
                                name={v.name.toLowerCase().includes('truck') ? "truck" : "car-estate"} 
                                size={28} 
                                color={isSelected ? BRAND.primary : '#4a5448'} 
                            />
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.vehicleName, isSelected && { color: BRAND.primary }]}>{v.name}</Text>
                                <Text style={styles.vehicleReg}>{v.registrationNumber}</Text>
                            </View>
                            <View style={[styles.selectionDot, isSelected && { backgroundColor: BRAND.primary }]} />
                        </TouchableOpacity>
                    );
                })}
            </View>
        </Animated.View>

        {/* --- Dispatch Summary & Button --- */}
        <View style={styles.footerSpacer} />
      </ScrollView>

      {/* --- Floating Dispatch Button --- */}
      <View style={[styles.dispatchFooter, { paddingBottom: insets.bottom + 20 }]}>
          <LinearGradient 
            colors={[BRAND.primary, '#294c30']} 
            style={styles.dispatchGradient}
          >
              <TouchableOpacity 
                style={styles.dispatchMainBtn}
                onPress={handleCreateTask}
                disabled={scheduling || !selectedPickup || !workerId || !vehicleId}
              >
                  {scheduling ? (
                      <ActivityIndicator color="#fff" />
                  ) : (
                      <>
                        <View style={styles.btnInfo}>
                            <Text style={styles.btnTitle}>Confirm Dispatch</Text>
                            <Text style={styles.btnMeta}>
                                {!selectedPickup ? 'Select Request' : 
                                 !workerId ? 'Assign Personnel' : 
                                 !vehicleId ? 'Select Vehicle' : 'Ready for Deployment'}
                            </Text>
                        </View>
                        <View style={styles.btnIconWrap}>
                            <Ionicons name="navigate-outline" size={24} color={BRAND.primary} />
                        </View>
                      </>
                  )}
              </TouchableOpacity>
          </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BRAND.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, gap: 12 },
  backButton: { padding: 10, backgroundColor: '#fff', borderRadius: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  title: { fontSize: 24, fontWeight: '900', color: BRAND.textDark, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: BRAND.textMid, fontWeight: '600', opacity: 0.7 },
  badge: { backgroundColor: BRAND.primary + '15', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, marginLeft: 'auto' },
  badgeText: { color: BRAND.primary, fontSize: 12, fontWeight: '800' },
  progressContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, gap: 10 },
  stepCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#e8f0e8' },
  stepCircleActive: { backgroundColor: BRAND.primary, borderColor: BRAND.primary },
  stepText: { fontSize: 14, fontWeight: '800', color: '#666' },
  stepTextActive: { color: '#fff' },
  stepLine: { width: 40, height: 2, backgroundColor: '#e8f0e8', borderRadius: 1 },
  stepLineActive: { backgroundColor: BRAND.primary },
  mainScroll: { flex: 1 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 15, marginTop: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: BRAND.textDark },
  clearText: { fontSize: 14, color: BRAND.danger, fontWeight: '700' },
  subLabel: { fontSize: 12, color: BRAND.textMid, fontWeight: '700' },
  pickupList: { paddingHorizontal: 20, gap: 15, paddingBottom: 10 },
  pickupCard: { width: 240, backgroundColor: '#fff', borderRadius: 24, padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 5, flexDirection: 'row', alignItems: 'center', gap: 15, borderWidth: 2, borderColor: 'transparent' },
  selectedPickupCard: { borderColor: BRAND.primary, backgroundColor: BRAND.primary + '05' },
  pickupImage: { width: 65, height: 65, borderRadius: 18 },
  pickupInfo: { flex: 1 },
  pickupUser: { fontSize: 16, fontWeight: '800', color: BRAND.textDark },
  pickupAddress: { fontSize: 12, color: BRAND.textMid, marginTop: 2, opacity: 0.8 },
  statusRowSmall: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  statusLabelSmall: { fontSize: 10, fontWeight: '800', color: BRAND.textMid, letterSpacing: 0.5 },
  checkWrap: { position: 'absolute', top: -10, right: -10, backgroundColor: '#fff', borderRadius: 12 },
  emptyRequests: { width: width - 40, alignItems: 'center', paddingVertical: 30, backgroundColor: '#fff', borderRadius: 24, gap: 10 },
  emptyText: { color: '#999', fontSize: 15, fontWeight: '600' },
  sectionBlock: { marginTop: 20 },
  pickerScroll: { paddingHorizontal: 20, gap: 12, paddingBottom: 10 },
  workerCard: { flexDirection: 'row', alignItems: 'center', padding: 12, paddingRight: 18, backgroundColor: '#fff', borderRadius: 20, gap: 12, borderWidth: 1, borderColor: BRAND.border, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 2 },
  selectedWorkerCard: { backgroundColor: BRAND.primary, borderColor: BRAND.primary },
  workerAvatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  workerName: { fontSize: 15, fontWeight: '800', color: BRAND.textDark },
  workerRole: { fontSize: 11, fontWeight: '600', color: BRAND.textMid },
  vehicleGrid: { paddingHorizontal: 20, gap: 12 },
  vehicleItem: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderRadius: 24, gap: 15, borderWidth: 1, borderColor: BRAND.border },
  selectedVehicleItem: { borderColor: BRAND.primary, backgroundColor: BRAND.primary + '05' },
  vehicleName: { fontSize: 16, fontWeight: '800', color: BRAND.textDark },
  vehicleReg: { fontSize: 12, fontWeight: '700', color: BRAND.textMid, opacity: 0.6 },
  selectionDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: BRAND.primary + '40' },
  footerSpacer: { height: 120 },
  dispatchFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20 },
  dispatchGradient: { borderRadius: 28, shadowColor: BRAND.primary, shadowOffset: { width: 0, height: 15 }, shadowOpacity: 0.3, shadowRadius: 25, elevation: 15 },
  dispatchMainBtn: { height: 75, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 25, gap: 15 },
  btnInfo: { flex: 1 },
  btnTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  btnMeta: { color: '#fff', fontSize: 12, fontWeight: '600', opacity: 0.7, marginTop: 2 },
  btnIconWrap: { width: 48, height: 48, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
