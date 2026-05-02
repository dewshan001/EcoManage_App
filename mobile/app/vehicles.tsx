import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RegisterVehicleModal from '@/components/RegisterVehicleModal';
import { useAuth } from '@/context/auth-context';
import { API_URL } from '@/constants/configs';

type VehicleStatus = 'Available' | 'In Use' | 'Maintenance';

type VehicleItem = {
  id: string;
  vehicleId: string;
  plateNumber: string;
  type: string;
  driver: string;
  condition: string;
  location: string;
  fuelLevel: number;
  status: VehicleStatus;
  nextService: string;
};

type TaskItem = {
  id: string;
  location: string;
  vehicleType: string;
  workers: number;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  status: 'Pending Vehicle' | 'Assigned' | 'Pending' | 'In Progress' | 'Completed';
  assignedVehicle?: string | null;
};

type MaintenanceStatus = 'Scheduled' | 'In Progress' | 'Overdue';

type MaintenanceItem = {
  id: number;
  plate: string;
  service: string;
  date: string;
  priority: 'Normal' | 'High' | 'Urgent';
  status: MaintenanceStatus;
};

const FILTER_OPTIONS: Array<'All' | VehicleStatus> = ['All', 'Available', 'In Use', 'Maintenance'];

const DEMO_TASKS: TaskItem[] = [];

const DEMO_MAINTENANCE: MaintenanceItem[] = [
  { id: 1, plate: 'WP-CAA-1234', service: 'Oil Change', date: '2026-04-15', priority: 'Normal', status: 'Scheduled' },
  { id: 2, plate: 'WP-CAB-5678', service: 'Brake Inspection', date: '2026-05-01', priority: 'Normal', status: 'Scheduled' },
  { id: 3, plate: 'CP-KAA-9012', service: 'Engine Overhaul', date: '2026-02-28', priority: 'High', status: 'In Progress' },
  { id: 4, plate: 'SP-GAA-3456', service: 'Tyre Replacement', date: '2026-04-28', priority: 'Normal', status: 'Scheduled' },
  { id: 5, plate: 'WP-CAC-7890', service: 'Annual Service', date: '2026-04-10', priority: 'Normal', status: 'Scheduled' },
  { id: 6, plate: 'NW-NAA-2345', service: 'Tank Sanitization', date: '2026-03-15', priority: 'Urgent', status: 'Overdue' },
];

export default function VehiclesScreen() {
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeView, setActiveView] = useState<'fleet' | 'tasks' | 'maintenance'>('fleet');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | VehicleStatus>('All');
  const [searchFocused, setSearchFocused] = useState(false);
  const [registerModalVisible, setRegisterModalVisible] = useState(false);
  const drawerAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  const router = useRouter();
  const { user } = useAuth();

  const fetchVehicles = async () => {
    try {
      const response = await fetch(`${API_URL}/api/vehicles`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        // Map _id to id and registrationNumber to plateNumber if needed
        const mappedVehicles = data.map((v: any) => ({
          ...v,
          id: v._id,
          plateNumber: v.registrationNumber
        }));
        setVehicles(mappedVehicles);
      }
    } catch (error) {
      console.error('Fetch vehicles failed', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterVehicle = async (newVehicle: any) => {
    try {
      const response = await fetch(`${API_URL}/api/vehicles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify(newVehicle),
      });
      if (response.ok) {
        fetchVehicles();
      } else {
        const error = await response.json();
        console.error('Registration failed:', error.message);
      }
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  const updateVehicleStatus = async (vehicleId: string, newStatus: VehicleStatus) => {
    try {
      const response = await fetch(`${API_URL}/api/vehicles/${vehicleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        fetchVehicles();
      }
    } catch (error) {
      console.error('Update status failed:', error);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const openDrawer = () => {
    setDrawerVisible(true);
    Animated.timing(drawerAnim, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(drawerAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setDrawerVisible(false);
      }
    });
  };

  const handleNavPress = (key: 'fleet' | 'tasks' | 'maintenance') => {
    setActiveView(key);
    closeDrawer();
  };

  const drawerTranslateX = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-260, 0],
  });

  const overlayOpacity = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.35],
  });

  const filteredVehicles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      const matchesFilter = activeFilter === 'All' || vehicle.status === activeFilter;
      const matchesQuery =
        !query ||
        vehicle.vehicleId.toLowerCase().includes(query) ||
        vehicle.plateNumber.toLowerCase().includes(query) ||
        vehicle.driver.toLowerCase().includes(query) ||
        vehicle.type.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });
  }, [activeFilter, searchQuery, vehicles]);

  const fleetStats = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter((vehicle) => vehicle.status === 'Available').length;
    const inUse = vehicles.filter((vehicle) => vehicle.status === 'In Use').length;
    const maintenance = vehicles.filter((vehicle) => vehicle.status === 'Maintenance').length;
    return { total, available, inUse, maintenance };
  }, [vehicles]);

  const pendingTasks = useMemo(
    () =>
      DEMO_TASKS.filter(
        (task) =>
          !task.assignedVehicle &&
          (task.status === 'Pending Vehicle' || task.status === 'Assigned' || task.status === 'Pending')
      ),
    []
  );

  const activeRoutes = useMemo(
    () => vehicles.filter((vehicle) => vehicle.status === 'In Use'),
    [vehicles]
  );

  const availablePool = useMemo(
    () => vehicles.filter((vehicle) => vehicle.status === 'Available'),
    [vehicles]
  );

  const maintenanceStats = useMemo(() => {
    const scheduled = DEMO_MAINTENANCE.filter((item) => item.status === 'Scheduled').length;
    const inProgress = DEMO_MAINTENANCE.filter((item) => item.status === 'In Progress').length;
    const overdue = DEMO_MAINTENANCE.filter((item) => item.status === 'Overdue').length;
    return { scheduled, inProgress, overdue };
  }, []);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 10, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
        <TouchableOpacity style={styles.menuButton} onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/(tabs)');
          }
        }}>
          <Feather name="arrow-left" size={20} color="#1f2937" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton} onPress={openDrawer}>
          <Feather name="menu" size={20} color="#1f2937" />
        </TouchableOpacity>
      </View>

      {activeView === 'fleet' ? (
        <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content}>
          <View style={styles.fleetHeader}>
            <View style={styles.fleetTitleWrap}>
              <View style={styles.fleetIconWrap}>
                <Text style={styles.fleetIconEmoji}>🚚</Text>
              </View>
              <View>
                <Text style={styles.fleetTitle}>Fleet Profiles</Text>
                <Text style={styles.fleetSubtitle}>Manage vehicle registry</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiRow}>
              <View style={[styles.kpiChip, styles.kpiChipGreen]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextGreen]}>
                  ✅ {fleetStats.available} Available
                </Text>
              </View>
              <View style={[styles.kpiChip, styles.kpiChipBlue]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextBlue]}>
                  📦 {fleetStats.inUse} Active
                </Text>
              </View>
              <View style={[styles.kpiChip, styles.kpiChipAmber]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextAmber]}>
                  🔧 {fleetStats.maintenance} Maint.
                </Text>
              </View>
            </ScrollView>
          </View>

          <View style={styles.panelCard}>
            <View style={styles.searchRow}>
              <View style={[styles.searchField, searchFocused && styles.searchFieldFocused]}>
                <Feather name="search" size={14} color="#6b7280" />
                <TextInput
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search plate, type, driver..."
                  placeholderTextColor="#9ca3af"
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                />
                {searchQuery ? (
                  <TouchableOpacity style={styles.searchClear} onPress={() => setSearchQuery('')}>
                    <Feather name="x" size={14} color="#6b7280" />
                  </TouchableOpacity>
                ) : null}
              </View>
              <View style={styles.countBadgeWrap}>
                <Text style={styles.countBadgeText}>
                  {filteredVehicles.length}/{vehicles.length}
                </Text>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option;
                return (
                  <TouchableOpacity
                    key={option}
                    style={[styles.filterPill, isActive ? styles.filterPillActive : styles.filterPillInactive]}
                    onPress={() => setActiveFilter(option)}>
                    <Text style={[styles.filterPillText, isActive ? styles.filterPillTextActive : styles.filterPillTextInactive]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.vehicleList}>
              {filteredVehicles.map((vehicle) => {
                const statusStyle = statusStyles[vehicle.status];
                return (
                  <View key={vehicle.id} style={styles.vehicleCard}>
                    <View style={styles.vehicleTopRow}>
                      <View style={styles.vehicleIconBox}>
                        <Text style={styles.vehicleEmoji}>🚚</Text>
                      </View>
                      <View style={styles.vehicleMeta}>
                        <Text style={styles.vehicleId}>{vehicle.vehicleId}</Text>
                        <Text style={styles.vehiclePlate}>{vehicle.plateNumber}</Text>
                      </View>
                      <View style={[styles.statusPill, statusStyle.pill]}>
                        <View style={[styles.statusPillDot, statusStyle.dot]} />
                        <Text style={[styles.statusText, statusStyle.text]}>{vehicle.status}</Text>
                      </View>
                    </View>

                    <View style={styles.vehicleGrid}>
                      <View style={styles.vehicleField}>
                        <Text style={styles.fieldLabel}>Type</Text>
                        <Text style={styles.fieldValue}>{vehicle.type}</Text>
                      </View>
                      <View style={styles.vehicleField}>
                        <Text style={styles.fieldLabel}>Driver</Text>
                        <Text style={styles.fieldValue}>{vehicle.driver}</Text>
                      </View>
                      <View style={styles.vehicleField}>
                        <Text style={styles.fieldLabel}>Condition</Text>
                        <Text style={styles.fieldValue}>{vehicle.condition}</Text>
                      </View>
                      <View style={styles.vehicleField}>
                        <Text style={styles.fieldLabel}>Location</Text>
                        <Text style={styles.fieldValue}>{vehicle.location}</Text>
                      </View>
                      <View style={styles.vehicleField}>
                        <Text style={styles.fieldLabel}>Fuel Level</Text>
                        <Text style={styles.fieldValue}>{vehicle.fuelLevel}%</Text>
                      </View>
                      <View style={styles.vehicleField}>
                        <Text style={styles.fieldLabel}>Next Service</Text>
                        <Text style={styles.fieldValue}>{vehicle.nextService}</Text>
                      </View>
                    </View>

                    <TouchableOpacity 
                      style={styles.updateButton}
                      onPress={() => {
                        const nextStatus: VehicleStatus = 
                          vehicle.status === 'Available' ? 'In Use' : 
                          vehicle.status === 'In Use' ? 'Maintenance' : 'Available';
                        updateVehicleStatus(vehicle.id, nextStatus);
                      }}
                    >
                      <Text style={styles.updateButtonText}>Update Status</Text>
                      <Feather name="refresh-cw" size={14} color="#4b5563" />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>
      ) : null}

      {activeView === 'tasks' ? (
        <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content}>
          <View style={styles.fleetHeader}>
            <View style={styles.fleetTitleWrap}>
              <View style={styles.fleetIconWrap}>
                <Text style={styles.fleetIconEmoji}>🗺️</Text>
              </View>
              <View>
                <Text style={styles.fleetTitle}>Task Assignment</Text>
                <Text style={styles.fleetSubtitle}>Dispatch to routes</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiRow}>
              <View style={[styles.kpiChip, styles.kpiChipGreen]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextGreen]}>
                  ✅ {fleetStats.available} Available
                </Text>
              </View>
              <View style={[styles.kpiChip, styles.kpiChipBlue]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextBlue]}>
                  📦 {fleetStats.inUse} Active
                </Text>
              </View>
              <View style={[styles.kpiChip, styles.kpiChipAmber]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextAmber]}>
                  🔧 {fleetStats.maintenance} Maint.
                </Text>
              </View>
            </ScrollView>
          </View>

          <View style={styles.panelCard}>
            <View style={styles.taskSection}>
              <View style={styles.taskHeader}>
                <View style={[styles.sectionDot, styles.sectionDotAmber]} />
                <Text style={styles.sectionLabel}>PENDING TASKS</Text>
                <Text style={styles.sectionBadge}>{pendingTasks.length}</Text>
              </View>
              {pendingTasks.length === 0 ? (
                <Text style={styles.emptyInlineText}>No pending tasks.</Text>
              ) : null}
            </View>

            <View style={styles.taskSection}>
              <View style={styles.taskHeader}>
                <View style={[styles.sectionDot, styles.sectionDotBlue]} />
                <Text style={styles.sectionLabel}>ACTIVE ROUTES</Text>
                <Text style={styles.sectionBadge}>{activeRoutes.length}</Text>
              </View>
              {activeRoutes.length === 0 ? (
                <Text style={styles.emptyInlineText}>No active routes.</Text>
              ) : null}
            </View>

            <View style={styles.taskSection}>
              <View style={styles.taskHeader}>
                <View style={[styles.sectionDot, styles.sectionDotGreen]} />
                <Text style={styles.sectionLabel}>AVAILABLE POOL</Text>
                <Text style={styles.sectionBadge}>{availablePool.length}</Text>
              </View>
              <View style={styles.poolList}>
                {availablePool.map((vehicle) => (
                  <View key={vehicle.id} style={styles.poolCard}>
                    <View style={styles.poolTopRow}>
                      <Text style={styles.poolTitle}>{vehicle.type}</Text>
                      <View style={styles.readyPill}>
                        <Text style={styles.readyText}>Ready</Text>
                      </View>
                    </View>
                    <View style={styles.poolTags}>
                      <View style={styles.poolTag}>
                        <Text style={styles.poolTagText}>⛽</Text>
                      </View>
                      <View style={styles.poolTag}>
                        <Text style={styles.poolTagText}>⚖️ t</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      ) : null}

      {activeView === 'maintenance' ? (
        <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content}>
          <View style={styles.fleetHeader}>
            <View style={styles.fleetTitleWrap}>
              <View style={styles.fleetIconWrap}>
                <Text style={styles.fleetIconEmoji}>🔧</Text>
              </View>
              <View>
                <Text style={styles.fleetTitle}>Maintenance</Text>
                <Text style={styles.fleetSubtitle}>Service schedule</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kpiRow}>
              <View style={[styles.kpiChip, styles.kpiChipGreen]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextGreen]}>
                  ✅ {fleetStats.available} Available
                </Text>
              </View>
              <View style={[styles.kpiChip, styles.kpiChipBlue]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextBlue]}>
                  📦 {fleetStats.inUse} Active
                </Text>
              </View>
              <View style={[styles.kpiChip, styles.kpiChipAmber]}>
                <Text style={[styles.kpiChipText, styles.kpiChipTextAmber]}>
                  🔧 {fleetStats.maintenance} Maint.
                </Text>
              </View>
            </ScrollView>
          </View>

          <View style={styles.panelCard}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.maintenanceKpiRow}>
              <View style={[styles.maintenanceKpiCard, styles.maintenanceKpiBlue]}>
                <Text style={styles.maintenanceKpiIcon}>📅</Text>
                <Text style={styles.maintenanceKpiValue}>{maintenanceStats.scheduled}</Text>
                <Text style={styles.maintenanceKpiLabel}>Scheduled</Text>
              </View>
              <View style={[styles.maintenanceKpiCard, styles.maintenanceKpiAmber]}>
                <Text style={styles.maintenanceKpiIcon}>🔧</Text>
                <Text style={styles.maintenanceKpiValue}>{maintenanceStats.inProgress}</Text>
                <Text style={styles.maintenanceKpiLabel}>In Progress</Text>
              </View>
              <View style={[styles.maintenanceKpiCard, styles.maintenanceKpiRed]}>
                <Text style={styles.maintenanceKpiIcon}>⚠️</Text>
                <Text style={styles.maintenanceKpiValue}>{maintenanceStats.overdue}</Text>
                <Text style={styles.maintenanceKpiLabel}>Overdue</Text>
              </View>
            </ScrollView>

            <View style={styles.maintenanceList}>
              {DEMO_MAINTENANCE.map((item) => {
                const statusStyle = maintenanceStatusStyles[item.status];
                const priorityStyle = maintenancePriorityStyles[item.priority];
                return (
                  <View
                    key={item.id}
                    style={[styles.maintenanceCard, item.status === 'Overdue' && styles.maintenanceCardOverdue]}>
                    <View style={styles.maintenanceTopRow}>
                      <View style={styles.maintenanceIconBox}>
                        <Text style={styles.vehicleEmoji}>🚚</Text>
                      </View>
                      <Text style={styles.maintenancePlate}>{item.plate}</Text>
                      <View style={[styles.priorityBadge, priorityStyle.badge]}>
                        <Text style={[styles.priorityText, priorityStyle.text]}>{item.priority}</Text>
                      </View>
                    </View>
                    <Text style={styles.maintenanceService}>{item.service}</Text>
                    <Text style={styles.maintenanceDate}>📅 {item.date}</Text>
                    <View style={[styles.maintenanceStatus, statusStyle.badge]}>
                      <Text style={[styles.maintenanceStatusText, statusStyle.text]}>{item.status}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.timelineWrap}>
              <Text style={styles.timelineTitle}>SERVICE TIMELINE</Text>
              {DEMO_MAINTENANCE.map((item) => {
                const dotStyle = timelineDotStyles[item.status];
                const priorityStyle = maintenancePriorityStyles[item.priority];
                return (
                  <View key={`timeline-${item.id}`} style={styles.timelineRow}>
                    <View style={[styles.timelineDot, dotStyle]} />
                    <View style={styles.timelineCard}>
                      <View style={styles.timelineHeader}>
                        <Text style={styles.timelinePlate}>{item.plate}</Text>
                        <View style={[styles.priorityBadge, priorityStyle.badge]}>
                          <Text style={[styles.priorityText, priorityStyle.text]}>{item.priority}</Text>
                        </View>
                      </View>
                      <Text style={styles.timelineService}>{item.service}</Text>
                      <Text style={styles.timelineDate}>📅 {item.date}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>
      ) : null}

      <RegisterVehicleModal
        visible={registerModalVisible}
        onClose={() => setRegisterModalVisible(false)}
        onRegister={handleRegisterVehicle}
      />

      {drawerVisible ? (
        <View style={styles.drawerLayer}>
          <Animated.View style={[styles.drawerOverlay, { opacity: overlayOpacity }]}>
            <TouchableOpacity style={styles.drawerOverlayTouch} onPress={closeDrawer} />
          </Animated.View>
          <Animated.View
            style={[
              styles.drawer,
              {
                paddingTop: insets.top + 24,
                transform: [{ translateX: drawerTranslateX }],
              },
            ]}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerSectionTitle}>NAVIGATION</Text>
              <TouchableOpacity style={styles.closeButton} onPress={closeDrawer}>
                <Feather name="x" size={16} color="#e5e7eb" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.navItem, activeView === 'fleet' && styles.navItemActive]}
              onPress={() => handleNavPress('fleet')}>
              <View style={styles.navItemIconWrap}>
                <Text style={styles.navEmoji}>🚚</Text>
              </View>
              <View style={styles.navItemText}>
                <Text style={styles.navItemLabel}>Fleet Profiles</Text>
                <Text style={styles.navItemDesc}>Manage vehicle registry</Text>
              </View>
              {activeView === 'fleet' ? <View style={styles.navActiveDot} /> : null}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navItem, activeView === 'tasks' && styles.navItemActive]}
              onPress={() => handleNavPress('tasks')}>
              <View style={styles.navItemIconWrap}>
                <Text style={styles.navEmoji}>🗺️</Text>
              </View>
              <View style={styles.navItemText}>
                <Text style={styles.navItemLabel}>Task Assignment</Text>
                <Text style={styles.navItemDesc}>Dispatch to routes</Text>
              </View>
              {activeView === 'tasks' ? <View style={styles.navActiveDot} /> : null}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navItem, activeView === 'maintenance' && styles.navItemActive]}
              onPress={() => handleNavPress('maintenance')}>
              <View style={styles.navItemIconWrap}>
                <Text style={styles.navEmoji}>🔧</Text>
              </View>
              <View style={styles.navItemText}>
                <Text style={styles.navItemLabel}>Maintenance</Text>
                <Text style={styles.navItemDesc}>Service schedule</Text>
              </View>
              {activeView === 'maintenance' ? <View style={styles.navActiveDot} /> : null}
            </TouchableOpacity>

            <View style={styles.drawerDivider} />

            <Text style={styles.drawerSectionTitle}>FLEET STATUS</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotTotal]} />
              <Text style={styles.statusLabel}>Total</Text>
              <Text style={styles.statusValue}>{fleetStats.total}</Text>
            </View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotAvailable]} />
              <Text style={styles.statusLabel}>Available</Text>
              <Text style={styles.statusValue}>{fleetStats.available}</Text>
            </View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotInUse]} />
              <Text style={styles.statusLabel}>In Use</Text>
              <Text style={styles.statusValue}>{fleetStats.inUse}</Text>
            </View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotMaintenance]} />
              <Text style={styles.statusLabel}>Maintenance</Text>
              <Text style={styles.statusValue}>{fleetStats.maintenance}</Text>
            </View>

            <View style={styles.drawerFooter}>
              <TouchableOpacity
                style={styles.registerButton}
                onPress={() => {
                  closeDrawer();
                  setRegisterModalVisible(true);
                }}
              >
                <Text style={styles.registerButtonText}>+ Register Vehicle</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#dbe8db',
  },
  header: {
    paddingTop: 12,
    paddingHorizontal: 12,
  },
  menuButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  contentScroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 32,
  },
  fleetHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 10,
  },
  fleetTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fleetIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(56,102,65,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fleetIconEmoji: {
    fontSize: 16,
  },
  fleetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
  },
  fleetSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  kpiRow: {
    gap: 8,
  },
  kpiChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    backgroundColor: '#ffffff',
  },
  kpiChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  kpiChipGreen: {
    backgroundColor: 'rgba(5,150,105,0.08)',
    borderColor: 'rgba(5,150,105,0.2)',
  },
  kpiChipTextGreen: {
    color: '#059669',
  },
  kpiChipBlue: {
    backgroundColor: 'rgba(37,99,235,0.07)',
    borderColor: 'rgba(37,99,235,0.2)',
  },
  kpiChipTextBlue: {
    color: '#2563eb',
  },
  kpiChipAmber: {
    backgroundColor: 'rgba(217,119,6,0.08)',
    borderColor: 'rgba(217,119,6,0.2)',
  },
  kpiChipTextAmber: {
    color: '#d97706',
  },
  panelCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 14,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  taskSection: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionDotAmber: {
    backgroundColor: '#d97706',
  },
  sectionDotBlue: {
    backgroundColor: '#2563eb',
  },
  sectionDotGreen: {
    backgroundColor: '#059669',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#374151',
    letterSpacing: 0.8,
  },
  sectionBadge: {
    marginLeft: 'auto',
    backgroundColor: '#f0f2f0',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
  },
  emptyInlineText: {
    fontSize: 12,
    color: '#6b7280',
  },
  poolList: {
    gap: 10,
  },
  poolCard: {
    backgroundColor: '#f6fbf8',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(5,150,105,0.15)',
  },
  poolTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  poolTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
  },
  readyPill: {
    backgroundColor: 'rgba(5,150,105,0.12)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  readyText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  poolTags: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  poolTag: {
    backgroundColor: '#f3f4f6',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  poolTagText: {
    fontSize: 11,
    color: '#6b7280',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  searchFieldFocused: {
    borderColor: '#386641',
    shadowColor: '#386641',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#1f2937',
    paddingVertical: 2,
  },
  searchClear: {
    padding: 4,
  },
  countBadgeWrap: {
    backgroundColor: '#f0f2f0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  filterRow: {
    marginTop: 12,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterPillActive: {
    backgroundColor: '#386641',
    borderColor: '#386641',
    shadowColor: '#386641',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  filterPillInactive: {
    backgroundColor: '#ffffff',
    borderColor: 'rgba(107,114,128,0.2)',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  filterPillTextActive: {
    color: '#ffffff',
  },
  filterPillTextInactive: {
    color: '#6b7280',
  },
  vehicleList: {
    marginTop: 12,
    gap: 12,
  },
  vehicleCard: {
    backgroundColor: '#f9fbf9',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  vehicleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  vehicleIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(56,102,65,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  vehicleEmoji: {
    fontSize: 16,
  },
  vehicleMeta: {
    flex: 1,
  },
  vehicleId: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1f2937',
  },
  vehiclePlate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusPillAvailable: {
    backgroundColor: 'rgba(5,150,105,0.12)',
  },
  statusPillInUse: {
    backgroundColor: 'rgba(37,99,235,0.12)',
  },
  statusPillMaintenance: {
    backgroundColor: 'rgba(217,119,6,0.12)',
  },
  statusPillDotAvailable: {
    backgroundColor: '#059669',
  },
  statusPillDotInUse: {
    backgroundColor: '#2563eb',
  },
  statusPillDotMaintenance: {
    backgroundColor: '#d97706',
  },
  statusTextAvailable: {
    color: '#059669',
  },
  statusTextInUse: {
    color: '#2563eb',
  },
  statusTextMaintenance: {
    color: '#d97706',
  },
  vehicleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 10,
    columnGap: 12,
  },
  vehicleField: {
    width: '47%',
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  fieldValue: {
    fontSize: 13,
    color: '#1f2937',
    marginTop: 4,
  },
  updateButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    backgroundColor: '#ffffff',
  },
  updateButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
  },
  maintenanceKpiRow: {
    gap: 12,
    marginBottom: 12,
  },
  maintenanceKpiCard: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    minWidth: 140,
  },
  maintenanceKpiBlue: {
    backgroundColor: 'rgba(37,99,235,0.06)',
    borderColor: 'rgba(37,99,235,0.15)',
  },
  maintenanceKpiAmber: {
    backgroundColor: 'rgba(217,119,6,0.08)',
    borderColor: 'rgba(217,119,6,0.2)',
  },
  maintenanceKpiRed: {
    backgroundColor: 'rgba(220,38,38,0.08)',
    borderColor: 'rgba(220,38,38,0.2)',
  },
  maintenanceKpiIcon: {
    fontSize: 16,
  },
  maintenanceKpiValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1f2937',
    marginTop: 6,
  },
  maintenanceKpiLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    color: '#6b7280',
    marginTop: 2,
  },
  maintenanceList: {
    gap: 10,
  },
  maintenanceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  maintenanceCardOverdue: {
    backgroundColor: 'rgba(220,38,38,0.04)',
  },
  maintenanceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  maintenanceIconBox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: 'rgba(56,102,65,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  maintenancePlate: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#1f2937',
  },
  maintenanceService: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 6,
  },
  maintenanceDate: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginTop: 6,
  },
  maintenanceStatus: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 8,
  },
  maintenanceStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  timelineWrap: {
    marginTop: 14,
  },
  timelineTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#6b7280',
    marginBottom: 10,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: '#ffffff',
  },
  timelineDotScheduled: {
    backgroundColor: '#059669',
  },
  timelineDotInProgress: {
    backgroundColor: '#d97706',
  },
  timelineDotOverdue: {
    backgroundColor: '#dc2626',
  },
  timelineCard: {
    backgroundColor: '#f8faf8',
    borderRadius: 10,
    padding: 10,
    flex: 1,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timelinePlate: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1f2937',
  },
  timelineService: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 6,
  },
  timelineDate: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginTop: 6,
  },
  drawerLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  drawerOverlayTouch: {
    flex: 1,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 260,
    backgroundColor: '#1b2d1e',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 20,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  drawerSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1,
    marginBottom: 12,
  },
  closeButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  navItemActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    paddingHorizontal: 10,
  },
  navItemIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navEmoji: {
    fontSize: 16,
  },
  navItemText: {
    flex: 1,
    marginLeft: 10,
  },
  navItemLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  navItemDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 2,
  },
  navActiveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4ade80',
  },
  drawerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  statusDotTotal: {
    backgroundColor: '#a3d2ab',
  },
  statusDotAvailable: {
    backgroundColor: '#34d399',
  },
  statusDotInUse: {
    backgroundColor: '#60a5fa',
  },
  statusDotMaintenance: {
    backgroundColor: '#fbbf24',
  },
  statusLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  statusValue: {
    marginLeft: 'auto',
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  drawerFooter: {
    marginTop: 'auto',
  },
  registerButton: {
    backgroundColor: 'rgba(56,102,65,0.9)',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  registerButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
});

const statusStyles = {
  Available: {
    pill: styles.statusPillAvailable,
    dot: styles.statusPillDotAvailable,
    text: styles.statusTextAvailable,
  },
  'In Use': {
    pill: styles.statusPillInUse,
    dot: styles.statusPillDotInUse,
    text: styles.statusTextInUse,
  },
  Maintenance: {
    pill: styles.statusPillMaintenance,
    dot: styles.statusPillDotMaintenance,
    text: styles.statusTextMaintenance,
  },
};

const maintenanceStatusStyles = {
  Scheduled: {
    badge: { backgroundColor: 'rgba(37,99,235,0.12)' },
    text: { color: '#2563eb' },
  },
  'In Progress': {
    badge: { backgroundColor: 'rgba(217,119,6,0.15)' },
    text: { color: '#d97706' },
  },
  Overdue: {
    badge: { backgroundColor: 'rgba(220,38,38,0.12)' },
    text: { color: '#dc2626' },
  },
} as const;

const maintenancePriorityStyles = {
  Normal: {
    badge: { backgroundColor: 'rgba(5,150,105,0.2)' },
    text: { color: '#059669' },
  },
  High: {
    badge: { backgroundColor: 'rgba(217,119,6,0.2)' },
    text: { color: '#d97706' },
  },
  Urgent: {
    badge: { backgroundColor: 'rgba(220,38,38,0.2)' },
    text: { color: '#dc2626' },
  },
} as const;

const timelineDotStyles = {
  Scheduled: styles.timelineDotScheduled,
  'In Progress': styles.timelineDotInProgress,
  Overdue: styles.timelineDotOverdue,
} as const;
