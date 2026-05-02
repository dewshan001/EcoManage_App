import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  View,
  FlatList,
  Modal,
  Dimensions,
  Text,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import Animated, { FadeInUp, FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/context/auth-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { API_URL } from '@/constants/configs';

const { width } = Dimensions.get('window');

const BRAND = {
    primary: '#386641',
    secondary: '#a7c957',
    textDark: '#1a1f1b',
    bg: '#f8faf7',
    white: '#ffffff',
    border: '#e8f0e8',
};

type Pickup = {
  _id: string;
  image: string;
  user: { name: string; email: string };
  location: { address: string };
  status: string;
  description?: string;
  assignedWorker?: { _id: string; name: string };
  assignedVehicle?: { _id: string; name: string; registrationNumber: string };
  billAmount: number;
  createdAt: string;
};

type Worker = { _id: string; name: string; role: string };
type Vehicle = { _id: string; name: string; registrationNumber: string };

export default function ManagerDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme as keyof typeof Colors];

  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [selectedPickup, setSelectedPickup] = useState<Pickup | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  
  const [status, setStatus] = useState('');
  const [workerId, setWorkerId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchPickups(), fetchWorkers(), fetchVehicles()]);
    setLoading(false);
  };

  const fetchPickups = async () => {
    try {
      const res = await fetch(`${API_URL}/api/pickups`, {
        headers: { 'Authorization': `Bearer ${user?.token}` },
      });
      const data = await res.json();
      if (res.ok) setPickups(data);
    } catch (error) { console.error(error); }
  };

  const fetchWorkers = async () => {
    try {
      const res = await fetch(`${API_URL}/api/workers`, {
        headers: { 'Authorization': `Bearer ${user?.token}` },
      });
      const data = await res.json();
      if (res.ok) setWorkers(data);
    } catch (error) { console.error(error); }
  };

  const fetchVehicles = async () => {
    try {
      const res = await fetch(`${API_URL}/api/vehicles`, {
        headers: { 'Authorization': `Bearer ${user?.token}` },
      });
      const data = await res.json();
      if (res.ok) setVehicles(data);
    } catch (error) { console.error(error); }
  };

  const handleUpdate = async () => {
    if (!selectedPickup) return;
    setUpdating(true);
    try {
      // If setting to scheduled, create a task
      if (status === 'scheduled') {
        if (!workerId || !vehicleId) {
          Alert.alert('Error', 'Please assign at least one worker and a vehicle');
          setUpdating(false);
          return;
        }

        const taskRes = await fetch(`${API_URL}/api/tasks`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user?.token}`,
          },
          body: JSON.stringify({
            pickupId: selectedPickup._id,
            workerIds: [workerId],
            vehicleId: vehicleId,
            notes: 'Scheduled by manager',
          }),
        });

        if (!taskRes.ok) {
          const taskData = await taskRes.json();
          throw new Error(taskData.message || 'Failed to create task');
        }
      }

      // Update pickup details
      const res = await fetch(`${API_URL}/api/pickups/${selectedPickup._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          status: status || undefined,
          assignedWorker: workerId || undefined,
          assignedVehicle: vehicleId || undefined,
          billAmount: billAmount ? parseFloat(billAmount) : undefined,
        }),
      });

      if (res.ok) {
        Alert.alert('Success', status === 'scheduled' ? 'Task created and scheduled' : 'Pickup updated');
        setModalVisible(false);
        fetchPickups();
      } else {
        const data = await res.json();
        Alert.alert('Error', data.message || 'Update failed');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong');
    } finally {
      setUpdating(false);
    }
  };

  const openEditModal = (pickup: Pickup) => {
    setSelectedPickup(pickup);
    setStatus(pickup.status);
    setWorkerId(pickup.assignedWorker?._id || '');
    setVehicleId(pickup.assignedVehicle?._id || '');
    setBillAmount(pickup.billAmount?.toString() || '');
    setModalVisible(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f39c12';
      case 'approved': return '#3498db';
      case 'rejected': return '#e74c3c';
      case 'paid': return '#a7c957';
      case 'scheduled': return '#386641';
      case 'completed': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  const stats = [
    { label: 'Pending', value: pickups.filter(p => p.status === 'pending').length.toString(), icon: 'time-outline', color: '#f39c12' },
    { label: 'Workers', value: workers.length.toString(), icon: 'people-outline', color: '#3498db' },
    { label: 'Vehicles', value: vehicles.length.toString(), icon: 'bus-outline', color: '#2ecc71' },
  ];

  const quickActions = [
    { label: 'Dispatch', icon: 'paper-plane-outline', color: '#3498db', route: '/operations' },
    { label: 'Workers', icon: 'people-outline', color: '#386641', route: '/workers' },
    { label: 'Vehicles', icon: 'car-sport-outline', color: '#a7c957', route: '/vehicles' },
    { label: 'Billing', icon: 'receipt-outline', color: '#bc4749', route: '/billing' },
  ];

  const renderPickupItem = ({ item, index }: { item: Pickup; index: number }) => (
    <Animated.View entering={FadeInUp.delay(index * 100)}>
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: BRAND.white, borderColor: BRAND.border }]}
        onPress={() => openEditModal(item)}
      >
        <Image source={{ uri: item.image }} style={styles.cardImage} />
        <View style={styles.cardInfo}>
          <Text style={styles.cardUser}>{item.user.name}</Text>
          <Text style={styles.cardAddress} numberOfLines={1}>{item.location.address}</Text>
          <View style={styles.cardFooter}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
            {item.billAmount > 0 && (
              <Text style={styles.billText}>LKR {item.billAmount}</Text>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient colors={['#e8f1e6', '#f8faf7']} style={StyleSheet.absoluteFillObject} />

      {/* --- Header --- */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity style={styles.backArrow} onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(tabs)');
            }
          }}>
            <Ionicons name="arrow-back" size={24} color={BRAND.textDark} />
          </TouchableOpacity>
          <View>
            <Text style={styles.greeting}>Management,</Text>
            <Text style={styles.userName}>{user?.name} 🛡️</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.homeButton} onPress={() => router.push('/(tabs)')}>
            <Ionicons name="home-outline" size={22} color={BRAND.primary} />
            <Text style={styles.homeButtonText}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileAvatar} onPress={() => router.push('/(tabs)/profile')}>
            <Image 
              source={{ uri: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200' }} 
              style={styles.avatarImage} 
            />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={pickups}
        keyExtractor={(item) => item._id}
        renderItem={renderPickupItem}
        onRefresh={() => { setRefreshing(true); fetchData().then(() => setRefreshing(false)); }}
        refreshing={refreshing}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={
          <>
            {/* --- Stats --- */}
            <View style={styles.statsContainer}>
              <Text style={styles.sectionTitle}>Operations Overview</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsScroll}>
                {stats.map((stat, index) => (
                  <Animated.View key={index} entering={FadeInRight.delay(index * 100)} style={[styles.statCard, { borderLeftColor: stat.color }]}>
                    <View style={[styles.statIconWrap, { backgroundColor: stat.color + '15' }]}>
                      <Ionicons name={stat.icon as any} size={20} color={stat.color} />
                    </View>
                    <Text style={styles.statValue}>{stat.value}</Text>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                  </Animated.View>
                ))}
              </ScrollView>
            </View>

            {/* --- Quick Actions --- */}
            <View style={styles.actionsContainer}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
              <View style={styles.actionsGrid}>
                {quickActions.map((action, index) => (
                  <TouchableOpacity key={index} style={styles.actionBtn} onPress={() => router.push(action.route as any)}>
                    <View style={[styles.actionIconWrap, { backgroundColor: action.color + '10' }]}>
                      <Ionicons name={action.icon as any} size={24} color={action.color} />
                    </View>
                    <Text style={styles.actionLabel}>{action.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Text style={styles.sectionTitle}>Pickup Requests</Text>
          </>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color={BRAND.primary} style={{ marginTop: 50 }} />
          ) : (
            <Text style={styles.empty}>No requests found</Text>
          )
        }
      />

      {/* --- Modal --- */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Request</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#000" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalImageContainer}>
                <Image source={{ uri: selectedPickup?.image }} style={styles.modalImage} contentFit="contain" />
              </View>

              <Text style={styles.label}>Action</Text>
              <View style={styles.statusRow}>
                {selectedPickup?.status === 'pending' ? (
                  // Only Approve/Reject for Pending
                  ['approved', 'rejected'].map((s) => (
                    <TouchableOpacity 
                      key={s} 
                      style={[styles.statusBtn, status === s && { backgroundColor: getStatusColor(s) }]}
                      onPress={() => setStatus(s)}
                    >
                      <Text style={[styles.statusBtnText, status === s && { color: '#fff' }]}>{s}</Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  // Full flow for Approved/Scheduled
                  ['approved', 'rejected', 'scheduled', 'completed'].map((s) => {
                    const isDisabled = s === 'scheduled' && selectedPickup?.status === 'pending';
                    return (
                      <TouchableOpacity 
                        key={s} 
                        style={[
                          styles.statusBtn, 
                          status === s && { backgroundColor: getStatusColor(s) },
                          isDisabled && { opacity: 0.4 }
                        ]}
                        onPress={() => !isDisabled && setStatus(s)}
                      >
                        <Text style={[styles.statusBtnText, status === s && { color: '#fff' }]}>{s}</Text>
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>

              {selectedPickup?.status !== 'pending' && (
                <>
                  <Text style={styles.label}>Assign Worker</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                    {workers.map(w => (
                      <TouchableOpacity 
                        key={w._id} 
                        style={[styles.pickerItem, workerId === w._id && { backgroundColor: BRAND.primary }]}
                        onPress={() => setWorkerId(w._id)}
                      >
                        <Text style={[styles.pickerText, workerId === w._id && { color: '#fff' }]}>{w.name}</Text>
                        <Text style={[styles.pickerSubtext, workerId === w._id && { color: '#eee' }]}>{w.role}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <Text style={styles.label}>Assign Vehicle</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                    {vehicles.map(v => (
                      <TouchableOpacity 
                        key={v._id} 
                        style={[styles.pickerItem, vehicleId === v._id && { backgroundColor: BRAND.primary }]}
                        onPress={() => setVehicleId(v._id)}
                      >
                        <Text style={[styles.pickerText, vehicleId === v._id && { color: '#fff' }]}>{v.name}</Text>
                        <Text style={[styles.pickerSubtext, vehicleId === v._id && { color: '#eee' }]}>{v.registrationNumber}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}

              <TouchableOpacity 
                style={[styles.submitBtn, { backgroundColor: BRAND.primary }]}
                onPress={handleUpdate}
                disabled={updating}
              >
                {updating ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Confirm Changes</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: BRAND.bg },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    backArrow: {
        padding: 8,
        borderRadius: 12,
        backgroundColor: BRAND.white,
        borderWidth: 1,
        borderColor: BRAND.border,
    },
    greeting: { fontSize: 16, color: '#666', fontWeight: '500' },
    userName: { fontSize: 24, fontWeight: '800', color: BRAND.textDark, marginTop: 2 },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    homeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: BRAND.white,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
        gap: 6,
        borderWidth: 1,
        borderColor: BRAND.border,
    },
    homeButtonText: { fontSize: 14, fontWeight: '700', color: BRAND.primary },
    profileAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: BRAND.white,
    },
    avatarImage: { width: '100%', height: '100%', borderRadius: 25 },
    scrollContent: { paddingBottom: 100 },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: BRAND.textDark,
        marginHorizontal: 20,
        marginTop: 25,
        marginBottom: 15,
    },
    statsContainer: { marginTop: 5 },
    statsScroll: { paddingHorizontal: 20, paddingBottom: 10 },
    statCard: {
        backgroundColor: BRAND.white,
        padding: 15,
        borderRadius: 20,
        marginRight: 15,
        width: 130,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    statIconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    statValue: { fontSize: 22, fontWeight: '800', color: BRAND.textDark },
    statLabel: { fontSize: 12, color: '#666', fontWeight: '600' },
    actionsContainer: { marginTop: 5 },
    actionsGrid: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 15,
    },
    actionBtn: {
        flex: 1,
        backgroundColor: BRAND.white,
        padding: 15,
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        borderWidth: 1,
        borderColor: BRAND.border,
    },
    actionIconWrap: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    actionLabel: { fontSize: 13, fontWeight: '700', color: BRAND.textDark },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 20,
        marginHorizontal: 20,
        marginBottom: 12,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 8,
        elevation: 2,
    },
    cardImage: { width: 70, height: 70, borderRadius: 12, marginRight: 15 },
    cardInfo: { flex: 1 },
    cardUser: { fontSize: 16, fontWeight: '800', color: BRAND.textDark },
    cardAddress: { fontSize: 14, color: '#666', marginTop: 2 },
    cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    statusText: { color: '#fff', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
    billText: { fontWeight: '800', color: '#27ae60', fontSize: 14 },
    empty: { textAlign: 'center', marginTop: 40, opacity: 0.5 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: BRAND.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, maxHeight: '90%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 22, fontWeight: '800', color: BRAND.textDark },
    label: { fontSize: 14, fontWeight: '800', color: BRAND.textDark, marginTop: 20, marginBottom: 12 },
    statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    statusBtn: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: BRAND.border, backgroundColor: BRAND.white },
    statusBtnText: { fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
    pickerScroll: { marginBottom: 5 },
    pickerItem: { padding: 15, borderRadius: 15, borderWidth: 1, borderColor: BRAND.border, marginRight: 12, backgroundColor: BRAND.white, minWidth: 120 },
    pickerText: { fontSize: 14, fontWeight: '800' },
    pickerSubtext: { fontSize: 12, opacity: 0.6, marginTop: 2 },
    input: { backgroundColor: BRAND.white, borderWidth: 1, borderColor: BRAND.border, borderRadius: 15, padding: 15, fontSize: 16, marginTop: 5 },
    submitBtn: { height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginTop: 35, marginBottom: 30, shadowColor: '#386641', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 8 },
    submitBtnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
    modalImageContainer: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
        borderRadius: 20,
        marginBottom: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: BRAND.border,
    },
    modalImage: {
        width: '100%',
        height: '100%',
    },
});
