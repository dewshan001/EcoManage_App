import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { API_URL } from '@/constants/configs';

type Task = {
    _id: string;
    pickup: {
        location: { address: string };
        description: string;
        image: string;
    };
    vehicle: {
        name: string;
        registrationNumber: string;
    };
    status: string;
    notes: string;
    createdAt: string;
};

export default function WorkerDashboard() {
    const { user } = useAuth();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [completingId, setCompletingId] = useState<string | null>(null);

    const fetchTasks = async () => {
        try {
            const response = await fetch(`${API_URL}/api/tasks/my-tasks`, {
                headers: {
                    Authorization: `Bearer ${user?.token}`,
                },
            });
            const data = await response.json();
            if (response.ok) {
                setTasks(data);
            }
        } catch (error) {
            console.error('Fetch tasks failed', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleCompleteTask = async (taskId: string) => {
        Alert.alert('Complete Task', 'Are you sure you have finished this collection?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Complete',
                onPress: async () => {
                    setCompletingId(taskId);
                    try {
                        const response = await fetch(`${API_URL}/api/tasks/${taskId}/complete`, {
                            method: 'PUT',
                            headers: {
                                Authorization: `Bearer ${user?.token}`,
                            },
                        });
                        if (response.ok) {
                            Alert.alert('Success', 'Task marked as completed');
                            fetchTasks();
                        } else {
                            const data = await response.json();
                            Alert.alert('Error', data.message || 'Failed to complete task');
                        }
                    } catch (error) {
                        Alert.alert('Error', 'Network request failed');
                    } finally {
                        setCompletingId(null);
                    }
                },
            },
        ]);
    };

    const renderTaskItem = ({ item }: { item: Task }) => (
        <View style={styles.taskCard}>
            <View style={styles.taskHeader}>
                <View style={[styles.statusBadge, { backgroundColor: item.status === 'completed' ? '#2f7a45' : '#f39c12' }]}>
                    <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
                </View>
                <Text style={styles.taskDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>

            <View style={styles.taskBody}>
                <View style={styles.infoRow}>
                    <Ionicons name="location-outline" size={18} color="#386641" />
                    <Text style={styles.addressText} numberOfLines={2}>{item.pickup.location.address}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Ionicons name="bus-outline" size={18} color="#386641" />
                    <Text style={styles.vehicleText}>{item.vehicle.name} ({item.vehicle.registrationNumber})</Text>
                </View>
                {item.notes && (
                    <View style={styles.notesBox}>
                        <Text style={styles.notesLabel}>Notes:</Text>
                        <Text style={styles.notesText}>{item.notes}</Text>
                    </View>
                )}
            </View>

            {item.status !== 'completed' && (
                <TouchableOpacity
                    style={styles.completeButton}
                    onPress={() => handleCompleteTask(item._id)}
                    disabled={completingId === item._id}
                >
                    {completingId === item._id ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="checkmark-done" size={20} color="#fff" />
                            <Text style={styles.completeButtonText}>Mark as Completed</Text>
                        </>
                    )}
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <LinearGradient colors={['#e8f1e6', '#f8faf7']} style={StyleSheet.absoluteFillObject} />
            
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#1a1f1b" />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>Worker Dashboard</Text>
                    <Text style={styles.headerSubtitle}>Assigned Collections</Text>
                </View>
            </View>

            <FlatList
                data={tasks}
                keyExtractor={(item) => item._id}
                renderItem={renderTaskItem}
                contentContainerStyle={styles.listContent}
                refreshing={refreshing}
                onRefresh={() => { setRefreshing(true); fetchTasks(); }}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="clipboard-outline" size={60} color="#ccc" />
                            <Text style={styles.emptyText}>No tasks assigned to you yet.</Text>
                        </View>
                    ) : (
                        <ActivityIndicator size="large" color="#386641" style={{ marginTop: 50 }} />
                    )
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8faf7' },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, gap: 15 },
    backButton: { padding: 8, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e8f0e8' },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#1a1f1b' },
    headerSubtitle: { fontSize: 14, color: '#4a5448' },
    listContent: { padding: 20, paddingBottom: 40 },
    taskCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#e8f0e8', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
    taskHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    statusText: { color: '#fff', fontSize: 10, fontWeight: '800' },
    taskDate: { fontSize: 12, color: '#768074' },
    taskBody: { gap: 10 },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    addressText: { flex: 1, fontSize: 15, color: '#1a1f1b', fontWeight: '600' },
    vehicleText: { fontSize: 14, color: '#4a5448' },
    notesBox: { backgroundColor: '#f8faf7', padding: 10, borderRadius: 12, marginTop: 5 },
    notesLabel: { fontSize: 12, fontWeight: '800', color: '#386641', marginBottom: 2 },
    notesText: { fontSize: 13, color: '#4a5448' },
    completeButton: { backgroundColor: '#386641', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 15, marginTop: 15 },
    completeButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
    emptyContainer: { alignItems: 'center', marginTop: 100, gap: 15 },
    emptyText: { fontSize: 16, color: '#768074', textAlign: 'center' },
});
