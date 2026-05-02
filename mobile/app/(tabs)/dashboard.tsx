import { Feather, Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
    Dimensions,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Alert,
    ActivityIndicator,
} from 'react-native';
import Animated, { FadeInUp, FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { API_URL } from '@/constants/configs';

const { width } = Dimensions.get('window');

const BRAND = {
    primary: '#386641',
    primaryHover: '#294c30',
    secondary: '#a7c957',
    accent: '#f2e8cf',
    textDark: '#1a1f1b',
    textMid: '#4a5448',
    textLight: '#768074',
    bg: '#f8faf7',
    white: '#ffffff',
    card: '#ffffff',
    border: '#e8f0e8',
};

const IMPACT_STATS = [
    { label: 'Waste Diverted', value: '24.5', unit: 'kg', icon: 'leaf-outline', color: '#386641' },
    { label: 'CO2 Saved', value: '12.8', unit: 'kg', icon: 'cloud-done-outline', color: '#6a994e' },
    { label: 'Eco Points', value: '850', unit: 'pts', icon: 'star-outline', color: '#bc4749' },
];

const QUICK_ACTIONS = [
    { label: 'Special Pickup', icon: 'calendar-outline', color: '#386641', route: '/(tabs)/pickup' },
    { label: 'My Bills', icon: 'receipt-outline', color: '#a7c957', route: '/billing' },
];

export default function UserDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [activeTab, setActiveTab] = useState('Overview');
    const [pickups, setPickups] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const userName = user?.name || 'Resident';

    const fetchPickups = async () => {
        try {
            const response = await fetch(`${API_URL}/api/pickups`, {
                headers: {
                    Authorization: `Bearer ${user?.token}`,
                },
            });
            const data = await response.json();
            if (response.ok) {
                setPickups(data);
            }
        } catch (error) {
            console.error('Fetch pickups failed', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPickups();
    }, []);

    const formatActivityDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today, ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (diffDays === 1) return 'Yesterday, ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return diffDays + ' days ago';
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <LinearGradient
                colors={['#e8f1e6', '#f8faf7']}
                style={StyleSheet.absoluteFillObject}
            />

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
                        <Text style={styles.greeting}>Welcome back,</Text>
                        <Text style={styles.userName}>{userName} 🌱</Text>
                    </View>
                </View>
                <View style={styles.headerRight}>
                    <TouchableOpacity 
                        style={styles.homeButton}
                        onPress={() => router.push('/(tabs)')}
                    >
                        <Ionicons name="home-outline" size={22} color={BRAND.primary} />
                        <Text style={styles.homeButtonText}>Home</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.profileAvatar}
                        onPress={() => router.push('/(tabs)/profile')}
                    >
                        <Image
                            source={{ uri: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop' }}
                            style={styles.avatarImage}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* --- Impact Stats --- */}
                <View style={styles.statsContainer}>
                    <Text style={styles.sectionTitle}>Your Eco Impact</Text>
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.statsScroll}
                    >
                        {IMPACT_STATS.map((stat, index) => (
                            <Animated.View 
                                key={stat.label}
                                entering={FadeInRight.delay(index * 100).duration(500)}
                                style={styles.statCard}
                            >
                                <View style={[styles.statIconWrap, { backgroundColor: stat.color + '15' }]}>
                                    <Ionicons name={stat.icon as any} size={24} color={stat.color} />
                                </View>
                                <Text style={styles.statValue}>{stat.value}</Text>
                                <Text style={styles.statUnit}>{stat.unit}</Text>
                                <Text style={styles.statLabel}>{stat.label}</Text>
                            </Animated.View>
                        ))}
                    </ScrollView>
                </View>

                {/* --- Next Collection --- */}
                <Animated.View 
                    entering={FadeInUp.delay(300).duration(600)}
                    style={styles.collectionCard}
                >
                    <LinearGradient
                        colors={[BRAND.primary, BRAND.primaryHover]}
                        style={styles.collectionGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.collectionHeader}>
                            <Text style={styles.collectionTitle}>Next Collection</Text>
                            <View style={styles.statusBadge}>
                                <Text style={styles.statusText}>Scheduled</Text>
                            </View>
                        </View>

                        <View style={styles.collectionMain}>
                            <View style={styles.dateTimeWrap}>
                                <Text style={styles.collectionDay}>Monday</Text>
                                <Text style={styles.collectionDate}>May 05, 2025</Text>
                            </View>
                            <View style={styles.timeWrap}>
                                <Ionicons name="time-outline" size={20} color="#ffffff" />
                                <Text style={styles.collectionTime}>08:30 AM</Text>
                            </View>
                        </View>

                        <View style={styles.collectionDivider} />

                        <View style={styles.collectionFooter}>
                            <View style={styles.wasteTypeWrap}>
                                <Ionicons name="trash-outline" size={16} color="#ffffffcc" />
                                <Text style={styles.wasteTypeText}>Organic & Recyclables</Text>
                            </View>
                            <TouchableOpacity style={styles.trackButton}>
                                <Text style={styles.trackButtonText}>Track Truck</Text>
                            </TouchableOpacity>
                        </View>
                    </LinearGradient>
                </Animated.View>

                {/* --- Quick Actions --- */}
                <View style={styles.actionsContainer}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.actionsGrid}>
                        {QUICK_ACTIONS.map((action, index) => (
                            <TouchableOpacity 
                                key={action.label}
                                style={styles.actionItem}
                                onPress={() => router.push(action.route as any)}
                            >
                                <View style={[styles.actionIconWrap, { backgroundColor: action.color + '12' }]}>
                                    <Ionicons name={action.icon as any} size={26} color={action.color} />
                                </View>
                                <Text style={styles.actionLabel}>{action.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* --- Recent Activity --- */}
                <View style={styles.activityContainer}>
                    <View style={styles.activityHeader}>
                        <Text style={styles.sectionTitle}>Recent Activity</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAllText}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    {pickups.length === 0 ? (
                        <View style={styles.activityCard}>
                            <Text style={[styles.activityTitle, { color: BRAND.textLight, textAlign: 'center', flex: 1 }]}>
                                No recent activity found
                            </Text>
                        </View>
                    ) : pickups.slice(0, 3).map((pickup, i) => (
                        <View key={pickup._id} style={styles.activityCard}>
                            <View style={[
                                styles.activityIcon, 
                                { 
                                    backgroundColor: 
                                        pickup.status === 'completed' ? '#38664120' : 
                                        pickup.status === 'scheduled' ? '#3498db20' : 
                                        pickup.status === 'approved' ? '#a7c95720' : '#f39c1220' 
                                }
                            ]}>
                                <Ionicons 
                                    name={
                                        pickup.status === 'completed' ? "checkmark-circle" : 
                                        pickup.status === 'scheduled' ? "bus-outline" : 
                                        pickup.status === 'approved' ? "thumbs-up-outline" : "time-outline"
                                    } 
                                    size={20} 
                                    color={
                                        pickup.status === 'completed' ? "#386641" : 
                                        pickup.status === 'scheduled' ? "#3498db" : 
                                        pickup.status === 'approved' ? "#386641" : "#f39c12"
                                    } 
                                />
                            </View>
                            <View style={styles.activityInfo}>
                                <Text style={styles.activityTitle}>
                                    {pickup.status === 'pending' ? 'Pickup Requested' : 
                                     pickup.status === 'approved' ? 'Request Approved' :
                                     pickup.status === 'scheduled' ? 'Collection Ongoing' :
                                     pickup.status === 'completed' ? 'Collection Completed' :
                                     `Status: ${pickup.status}`}
                                </Text>
                                <Text style={styles.activityTime}>
                                    {formatActivityDate(pickup.createdAt)}
                                </Text>
                            </View>
                            <View style={styles.chevronWrap}>
                                <Ionicons name="chevron-forward" size={18} color="#ccc" />
                            </View>
                        </View>
                    ))}
                </View>

                {/* --- Eco Tip --- */}
                <View style={styles.tipCard}>
                    <View style={styles.tipIconWrap}>
                        <Ionicons name="bulb-outline" size={24} color={BRAND.primary} />
                    </View>
                    <View style={styles.tipContent}>
                        <Text style={styles.tipTitle}>Eco Tip of the Day</Text>
                        <Text style={styles.tipBody}>
                            Rinsing your plastic containers before recycling prevents contamination and ensures they can be processed correctly.
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Custom Bottom padding to account for tab bar area if needed */}
            <View style={{ height: 80 }} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BRAND.bg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 20,
    },
    backArrow: {
        padding: 8,
        borderRadius: 12,
        backgroundColor: BRAND.white,
        borderWidth: 1,
        borderColor: BRAND.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    greeting: {
        fontSize: 14,
        color: BRAND.textMid,
        fontWeight: '500',
    },
    userName: {
        fontSize: 24,
        fontWeight: '800',
        color: BRAND.textDark,
        marginTop: 2,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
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
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    homeButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: BRAND.primary,
    },
    profileAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: BRAND.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 25,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: BRAND.textDark,
        paddingHorizontal: 24,
        marginBottom: 16,
    },
    statsContainer: {
        marginBottom: 24,
    },
    statsScroll: {
        paddingLeft: 24,
        paddingRight: 12,
    },
    statCard: {
        width: 140,
        backgroundColor: BRAND.white,
        borderRadius: 24,
        padding: 16,
        marginRight: 12,
        borderWidth: 1,
        borderColor: BRAND.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    statIconWrap: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    statValue: {
        fontSize: 22,
        fontWeight: '800',
        color: BRAND.textDark,
    },
    statUnit: {
        fontSize: 12,
        fontWeight: '600',
        color: BRAND.textLight,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 13,
        color: BRAND.textMid,
        fontWeight: '500',
    },
    collectionCard: {
        marginHorizontal: 24,
        borderRadius: 30,
        overflow: 'hidden',
        marginBottom: 32,
        shadowColor: BRAND.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 8,
    },
    collectionGradient: {
        padding: 24,
    },
    collectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    collectionTitle: {
        color: '#ffffffcc',
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    statusBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 99,
    },
    statusText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '700',
    },
    collectionMain: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 20,
    },
    collectionDay: {
        color: '#ffffff',
        fontSize: 28,
        fontWeight: '800',
    },
    collectionDate: {
        color: '#ffffffcc',
        fontSize: 15,
        fontWeight: '600',
        marginTop: 2,
    },
    timeWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(0,0,0,0.1)',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
    },
    collectionTime: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '700',
    },
    collectionDivider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.15)',
        marginBottom: 20,
    },
    collectionFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    wasteTypeWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    wasteTypeText: {
        color: '#ffffffcc',
        fontSize: 13,
        fontWeight: '600',
    },
    trackButton: {
        backgroundColor: '#ffffff',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
    },
    trackButtonText: {
        color: BRAND.primary,
        fontSize: 13,
        fontWeight: '800',
    },
    actionsContainer: {
        marginBottom: 32,
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 18,
        justifyContent: 'space-between',
    },
    actionItem: {
        width: '47%',
        backgroundColor: BRAND.white,
        borderRadius: 24,
        padding: 16,
        marginBottom: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: BRAND.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 8,
        elevation: 1,
    },
    actionIconWrap: {
        width: 54,
        height: 54,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    actionLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: BRAND.textDark,
    },
    activityContainer: {
        marginBottom: 32,
    },
    activityHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    seeAllText: {
        color: BRAND.primary,
        fontSize: 13,
        fontWeight: '700',
        paddingRight: 24,
    },
    activityCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: BRAND.white,
        marginHorizontal: 24,
        padding: 16,
        borderRadius: 20,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: BRAND.border,
    },
    activityIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    activityInfo: {
        flex: 1,
    },
    activityTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: BRAND.textDark,
    },
    activityTime: {
        fontSize: 12,
        color: BRAND.textLight,
        marginTop: 2,
    },
    payButton: {
        backgroundColor: BRAND.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 70,
    },
    payButtonText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '800',
    },
    tipCard: {
        marginHorizontal: 24,
        backgroundColor: BRAND.accent + '40',
        borderRadius: 24,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 16,
        borderWidth: 1,
        borderColor: BRAND.accent,
    },
    tipIconWrap: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: BRAND.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tipContent: {
        flex: 1,
    },
    tipTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: BRAND.textDark,
        marginBottom: 4,
    },
    tipBody: {
        fontSize: 14,
        color: BRAND.textMid,
        lineHeight: 20,
    },
});
