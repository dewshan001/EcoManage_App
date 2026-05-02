import { useRouter } from 'expo-router';
import { safeGetItem } from '@/utils/safe-storage';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '@/context/auth-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { API_URL } from '@/constants/configs';

const API_BASE = `${API_URL}/api`;

const COLORS = {
  primary: '#10b981',
  primaryDark: '#059669',
  white: '#ffffff',
  textDark: '#1f2937',
  textMuted: '#6b7280',
  bg: '#f9fafb',
  card: '#ffffff',
  border: '#d1d5db',
  successBg: '#ecfdf5',
  successText: '#065f46',
  errorBg: '#fef2f2',
  errorText: '#991b1b',
  amber: '#f59e0b',
  blue: '#3b82f6',
  lightBg: '#f0fdf4',
};

type UserRole = 'resident' | 'admin';

type Invoice = {
  _id: string;
  invoiceId: string;
  status: 'paid' | 'unpaid';
  createdAt: string;
  taskType: string;
  user: { name: string };
  pickup: { _id: string };
  wasteFee: number;
  laborFee: number;
  vehicleFee: number;
  discount: number;
  total: number;
};

type Task = {
  _id: string;
  location: { address: string };
  user: { name: string };
  createdAt: string;
};

type BannerState = {
  type: 'success' | 'error';
  message: string;
} | null;

const DEFAULT_FEES: Record<string, { wasteFee: number; laborFee: number; vehicleFee: number }> = {
  'General Waste': { wasteFee: 500, laborFee: 300, vehicleFee: 400 },
  'Bulk Waste': { wasteFee: 1500, laborFee: 800, vehicleFee: 1000 },
  'Hazardous Waste': { wasteFee: 3000, laborFee: 1500, vehicleFee: 2000 },
  Recyclables: { wasteFee: 200, laborFee: 200, vehicleFee: 300 },
};

const MOCK_TASKS: Task[] = [];

function formatCurrency(value: number) {
  return `Rs. ${value.toLocaleString()}`;
}

function detectCardType(cardNumber: string) {
  const digits = cardNumber.replace(/\s+/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^(6011|65)/.test(digits)) return 'Discover';
  return 'Unknown';
}

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 19);
  const groups = digits.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function BillingScreen() {
  const [role, setRole] = useState<UserRole>('resident');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [wasteType, setWasteType] = useState('General Waste');
  const [wasteFee, setWasteFee] = useState('500');
  const [laborFee, setLaborFee] = useState('300');
  const [vehicleFee, setVehicleFee] = useState('400');
  const [discount, setDiscount] = useState('0');
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [submittingInvoice, setSubmittingInvoice] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [paymentVisible, setPaymentVisible] = useState(false);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  const [banner, setBanner] = useState<BannerState>(null);
  const bannerAnim = useRef(new Animated.Value(-80)).current;
  const loaderSpin = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0.8)).current;
  const insets = useSafeAreaInsets();

  const router = useRouter();
  const { user, role: authRole } = useAuth();



  useEffect(() => {
    Animated.loop(
      Animated.timing(loaderSpin, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      })
    ).start();
  }, [loaderSpin]);



  useEffect(() => {
    if (paymentSuccess) {
      Animated.spring(successScale, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    } else {
      successScale.setValue(0.8);
    }
  }, [paymentSuccess, successScale]);

  const rotation = loaderSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });



  const showBanner = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
    Animated.timing(bannerAnim, {
      toValue: 0,
      duration: 240,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(bannerAnim, {
          toValue: -80,
          duration: 200,
          useNativeDriver: true,
        }).start(() => setBanner(null));
      }, 2000);
    });
  };

  const refreshInvoices = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/billing`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setInvoices(data);
      } else {
        setError(data.message || 'Failed to fetch invoices');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingTasks = async () => {
    try {
      const response = await fetch(`${API_BASE}/billing/pending-tasks`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setTasks(data);
      }
    } catch (error) {
      console.error('Fetch pending tasks failed', error);
    }
  };

  useEffect(() => {
    if (user && role === 'admin') {
      fetchPendingTasks();
    }
  }, [user, role, invoiceOpen]);

  useEffect(() => {
    if (user) {
      if (['admin', 'manager', 'garbagemanager'].includes(authRole)) {
        setRole('admin');
      } else {
        setRole('resident');
      }
      refreshInvoices();
    }
  }, [user, authRole]);

  const stats = useMemo(() => {
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const pending = invoices.filter((inv) => inv.status === 'unpaid').reduce((sum, inv) => sum + inv.total, 0);
    return {
      revenue: totalRevenue,
      pending,
      count: invoices.length,
    };
  }, [invoices]);

  const handleWasteTypeChange = (value: string) => {
    setWasteType(value);
    const fees = DEFAULT_FEES[value];
    setWasteFee(String(fees.wasteFee));
    setLaborFee(String(fees.laborFee));
    setVehicleFee(String(fees.vehicleFee));
  };

  const handleGenerateInvoice = async () => {
    if (!selectedTask) {
      showBanner('error', 'Select a task first');
      return;
    }
    setSubmittingInvoice(true);
    try {
        const response = await fetch(`${API_BASE}/billing`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user?.token}`,
            },
            body: JSON.stringify({
                pickupId: selectedTask._id,
                wasteType,
                wasteFee,
                laborFee,
                vehicleFee,
                discount,
            }),
        });

        if (response.ok) {
            showBanner('success', 'Invoice generated and sent');
            setInvoiceOpen(false);
            setSelectedTask(null);
            refreshInvoices();
            fetchPendingTasks();
        } else {
            const data = await response.json();
            Alert.alert('Error', data.message || 'Failed to generate invoice');
        }
    } catch (error) {
        Alert.alert('Error', 'Network request failed');
    } finally {
        setSubmittingInvoice(false);
    }
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    Alert.alert('Delete Invoice?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_BASE}/billing/${invoiceId}`, {
              method: 'DELETE',
              headers: {
                Authorization: `Bearer ${user?.token}`,
              },
            });
            if (response.ok) {
              setInvoices((prev) => prev.filter((inv) => inv._id !== invoiceId));
              showBanner('success', 'Invoice deleted');
            } else {
              showBanner('error', 'Failed to delete invoice');
            }
          } catch (error) {
            showBanner('error', 'Network error');
          }
        },
      },
    ]);
  };

  const openPaymentModal = (invoice: Invoice) => {
    setPaymentInvoice(invoice);
    setPaymentVisible(true);
    setPaymentSuccess(false);
    setProcessingPayment(false);
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
  };

  const validatePayment = () => {
    const digits = cardNumber.replace(/\s+/g, '');
    if (!cardName.trim()) return 'Cardholder name is required';
    if (digits.length < 13 || digits.length > 19) return 'Card number is invalid';
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) return 'Expiry must be MM/YY';
    const [mm, yy] = cardExpiry.split('/').map(Number);
    if (mm < 1 || mm > 12) return 'Expiry month is invalid';
    if (!cardCvv || cardCvv.length < 3) return 'CVV is invalid';
    return null;
  };

  const handlePayment = async () => {
    const errorMessage = validatePayment();
    if (errorMessage) {
      Alert.alert('Payment Error', errorMessage);
      return;
    }

    setProcessingPayment(true);
    try {
        const response = await fetch(`${API_BASE}/billing/${paymentInvoice?._id}/pay`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${user?.token}`,
            },
        });

        if (response.ok) {
            setPaymentSuccess(true);
            refreshInvoices();
            setTimeout(() => {
                setPaymentVisible(false);
            }, 3000);
        } else {
            const data = await response.json();
            Alert.alert('Payment Failed', data.message || 'Failed to process payment');
        }
    } catch (error) {
        Alert.alert('Error', 'Network error while processing payment');
    } finally {
        setProcessingPayment(false);
    }
  };

  const cardType = detectCardType(cardNumber);
  const cardGradient =
    cardType === 'Visa'
      ? ['#1a56db', '#1e3a8a']
      : cardType === 'Mastercard'
        ? ['#dc2626', '#7c3aed']
        : cardType === 'Amex'
          ? ['#059669', '#0e7490']
          : cardType === 'Discover'
            ? ['#d97706', '#ea580c']
            : ['#1f2937', '#374151'];

  const totalDue = paymentInvoice?.total ?? 0;

  return (
    <View style={styles.wrapper}>
      {banner ? (
        <Animated.View
          style={[
            styles.banner,
            banner.type === 'success' ? styles.bannerSuccess : styles.bannerError,
            { transform: [{ translateY: bannerAnim }] },
          ]}
        >
          <Text style={banner.type === 'success' ? styles.bannerTextSuccess : styles.bannerTextError}>
            {banner.message}
          </Text>
        </Animated.View>
      ) : null}

      <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}>
        <View style={styles.headerRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <TouchableOpacity style={styles.backButton} onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)');
              }
            }}>
              <Feather name="arrow-left" size={20} color={COLORS.textDark} />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Services Payment & Billings</Text>
              <Text style={styles.headerSubtitle}>Track invoices, revenue, and payments in one place.</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={refreshInvoices}>
            <Feather name="refresh-cw" size={18} color={COLORS.textDark} />
          </TouchableOpacity>
        </View>

        {role === 'admin' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow}>
            <View style={[styles.statCard, styles.statCardWide]}>
              <View style={[styles.statIcon, styles.statIconGreen]}>
                <Feather name="dollar-sign" size={20} color={COLORS.primaryDark} />
              </View>
              <View>
                <Text style={styles.statLabel}>Total Revenue</Text>
                <Text style={styles.statValue}>{formatCurrency(stats.revenue)}</Text>
              </View>
            </View>
            <View style={[styles.statCard, styles.statCardWide]}>
              <View style={[styles.statIcon, styles.statIconAmber]}>
                <Feather name="clock" size={20} color={COLORS.amber} />
              </View>
              <View>
                <Text style={styles.statLabel}>Pending Payments</Text>
                <Text style={styles.statValue}>{formatCurrency(stats.pending)}</Text>
              </View>
            </View>
            <View style={[styles.statCard, styles.statCardWide]}>
              <View style={[styles.statIcon, styles.statIconBlue]}>
                <Feather name="file-text" size={20} color={COLORS.blue} />
              </View>
              <View>
                <Text style={styles.statLabel}>Total Invoices</Text>
                <Text style={styles.statValue}>{stats.count}</Text>
              </View>
            </View>
          </ScrollView>
        ) : null}

        {role === 'admin' ? (
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={styles.cardTitle}>Service Management</Text>
                <Text style={styles.cardSubtitle}>Generate invoices for completed tasks.</Text>
              </View>
              <TouchableOpacity
                style={styles.toggleButton}
                onPress={() => setInvoiceOpen(true)}
              >
                <Feather name="plus" size={16} color={COLORS.white} />
                <Text style={styles.toggleButtonText}>New Invoice</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{role === 'admin' ? 'All Invoices' : 'My Invoices'}</Text>

          {loading ? (
            <View style={styles.centered}>
              <Animated.View style={{ transform: [{ rotate: rotation }] }}>
                <Feather name="loader" size={20} color={COLORS.primary} />
              </Animated.View>
              <Text style={styles.loadingText}>Loading invoices…</Text>
            </View>
          ) : error ? (
            <View style={styles.centered}>
              <Feather name="alert-circle" size={20} color={COLORS.errorText} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={refreshInvoices}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : invoices.length === 0 ? (
            <View style={styles.centered}>
              <Feather name="file-text" size={28} color="rgba(0,0,0,0.25)" />
              <Text style={styles.emptyText}>No invoices found.</Text>
            </View>
          ) : (
            <View style={styles.invoiceList}>
              {invoices.map((invoice) => (
                <View key={invoice._id} style={styles.invoiceCard}>
                  <View style={styles.invoiceTopRow}>
                    <Text style={styles.invoiceId}>{invoice.invoiceId}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        invoice.status === 'paid' ? styles.statusPaid : styles.statusUnpaid,
                      ]}
                    >
                      <Text
                        style={
                          invoice.status === 'paid' ? styles.statusTextPaid : styles.statusTextUnpaid
                        }
                      >
                        {invoice.status === 'paid' ? 'Paid' : 'Unpaid'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.invoiceMeta}>
                    {new Date(invoice.createdAt).toLocaleDateString()} | {invoice.taskType}
                  </Text>
                  {role === 'admin' ? (
                    <Text style={styles.invoiceMeta}>Resident: {invoice.user.name} · Task {invoice.pickup._id.slice(-6).toUpperCase()}</Text>
                  ) : null}
                  <Text style={styles.invoiceMeta}>
                    Waste Rs. {invoice.wasteFee} / Labor Rs. {invoice.laborFee} / Vehicle Rs. {invoice.vehicleFee}
                    {invoice.discount ? ` / Discount -Rs. ${invoice.discount}` : ''}
                  </Text>
                  <Text style={styles.invoiceTotal}>Total {formatCurrency(invoice.total)}</Text>
                  <View style={styles.invoiceActions}>
                    {role !== 'admin' && invoice.status === 'unpaid' ? (
                      <TouchableOpacity style={styles.payButton} onPress={() => openPaymentModal(invoice)}>
                        <Feather name="credit-card" size={16} color={COLORS.primaryDark} />
                        <Text style={styles.payButtonText}>Pay Now</Text>
                      </TouchableOpacity>
                    ) : invoice.status === 'unpaid' && role === 'admin' ? (
                      <View style={styles.awaitingRow}>
                        <Feather name="clock" size={14} color={COLORS.amber} />
                        <Text style={styles.awaitingText}>Awaiting Payment</Text>
                      </View>
                    ) : (
                      <View style={styles.paidRow}>
                        <Feather name="check-circle" size={14} color={COLORS.primary} />
                        <Text style={styles.paidText}>Paid</Text>
                      </View>
                    )}
                    {role === 'admin' ? (
                      <TouchableOpacity onPress={() => handleDeleteInvoice(invoice._id)}>
                        <Feather name="trash-2" size={18} color="#ef4444" />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Modal visible={invoiceOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { maxHeight: '95%' }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View style={styles.sheetIcon}>
                <Feather name="file-plus" size={18} color={COLORS.primaryDark} />
              </View>
              <View style={styles.sheetTitleWrap}>
                <Text style={styles.sheetTitle}>Generate Invoice</Text>
                <Text style={styles.sheetSubtitle}>Pick a task and set charges</Text>
              </View>
              <TouchableOpacity onPress={() => setInvoiceOpen(false)}>
                <Feather name="x" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
              <View style={styles.stepRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>1</Text>
                </View>
                <View style={styles.stepTextWrap}>
                  <Text style={styles.stepTitle}>Select a Completed Task</Text>
                  <Text style={styles.stepSubtitle}>Pick a task to generate a billing invoice.</Text>
                </View>
              </View>

              {tasks.length === 0 ? (
                <View style={styles.infoBanner}>
                  <Feather name="check-circle" size={18} color={COLORS.primaryDark} />
                  <Text style={styles.infoBannerText}>No completed tasks waiting for an invoice.</Text>
                </View>
              ) : (
                <View style={styles.taskList}>
                  {tasks.map((task) => {
                    const selected = selectedTask?._id === task._id;
                    return (
                      <TouchableOpacity
                        key={task._id}
                        style={[styles.taskCard, selected && styles.taskCardSelected]}
                        onPress={() => setSelectedTask(task)}
                      >
                        <View style={styles.radioOuter}>
                          {selected ? <View style={styles.radioInner} /> : null}
                        </View>
                        <View style={styles.taskContent}>
                          <Text style={styles.taskId}>Task ID: {task._id.slice(-6).toUpperCase()}</Text>
                          <View style={styles.taskRow}>
                            <Feather name="map-pin" size={14} color={COLORS.textMuted} />
                            <Text style={styles.taskMeta} numberOfLines={2} ellipsizeMode="tail">{task.location.address}</Text>
                          </View>
                          <View style={styles.taskRow}>
                            <Feather name="user" size={14} color={COLORS.textMuted} />
                            <Text style={styles.taskMeta}>{task.user.name}</Text>
                          </View>
                          <Text style={styles.taskMeta}>{new Date(task.createdAt).toLocaleDateString()}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {selectedTask ? (
                <View style={styles.stepBlock}>
                  <View style={styles.stepRow}>
                    <View style={styles.stepBadge}>
                      <Text style={styles.stepBadgeText}>2</Text>
                    </View>
                    <View style={styles.stepTextWrap}>
                      <Text style={styles.stepTitle}>
                        Set Charges for {selectedTask._id.slice(-6).toUpperCase()}
                      </Text>
                      <Text style={styles.stepSubtitle}>
                        Invoice will be sent to {selectedTask.user.name}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.pickerRow}>
                    {Object.keys(DEFAULT_FEES).map((option) => (
                      <TouchableOpacity
                        key={option}
                        style={[styles.pickerItem, wasteType === option && styles.pickerItemActive]}
                        onPress={() => handleWasteTypeChange(option)}
                      >
                        <Text style={[styles.pickerText, wasteType === option && styles.pickerTextActive]}>
                          {option}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={styles.inputGrid}>
                    <View style={styles.inputBlock}>
                      <Text style={styles.inputLabel}>Waste Type Fee</Text>
                      <TextInput
                        style={[
                          styles.input,
                          focusedField === 'wasteFee' && styles.inputFocused,
                        ]}
                        keyboardType="numeric"
                        value={wasteFee}
                        onChangeText={setWasteFee}
                        onFocus={() => setFocusedField('wasteFee')}
                        onBlur={() => setFocusedField(null)}
                      />
                    </View>
                    <View style={styles.inputBlock}>
                      <Text style={styles.inputLabel}>Labor Fee</Text>
                      <TextInput
                        style={[
                          styles.input,
                          focusedField === 'laborFee' && styles.inputFocused,
                        ]}
                        keyboardType="numeric"
                        value={laborFee}
                        onChangeText={setLaborFee}
                        onFocus={() => setFocusedField('laborFee')}
                        onBlur={() => setFocusedField(null)}
                      />
                    </View>
                    <View style={styles.inputBlock}>
                      <Text style={styles.inputLabel}>Vehicle Fee</Text>
                      <TextInput
                        style={[
                          styles.input,
                          focusedField === 'vehicleFee' && styles.inputFocused,
                        ]}
                        keyboardType="numeric"
                        value={vehicleFee}
                        onChangeText={setVehicleFee}
                        onFocus={() => setFocusedField('vehicleFee')}
                        onBlur={() => setFocusedField(null)}
                      />
                    </View>
                    <View style={styles.inputBlock}>
                      <Text style={styles.inputLabel}>Discount (Rs.)</Text>
                      <TextInput
                        style={[
                          styles.input,
                          focusedField === 'discount' && styles.inputFocused,
                        ]}
                        keyboardType="numeric"
                        value={discount}
                        onChangeText={setDiscount}
                        onFocus={() => setFocusedField('discount')}
                        onBlur={() => setFocusedField(null)}
                        placeholder="0"
                      />
                    </View>
                  </View>

                  <View style={styles.feeBox}>
                    <View style={styles.feeRow}>
                      <Text style={styles.feeLabel}>Waste</Text>
                      <Text style={styles.feeValue}>Rs. {wasteFee}</Text>
                    </View>
                    <View style={styles.feeRow}>
                      <Text style={styles.feeLabel}>Labor</Text>
                      <Text style={styles.feeValue}>Rs. {laborFee}</Text>
                    </View>
                    <View style={styles.feeRow}>
                      <Text style={styles.feeLabel}>Vehicle</Text>
                      <Text style={styles.feeValue}>Rs. {vehicleFee}</Text>
                    </View>
                    <View style={styles.feeRow}>
                      <Text style={styles.feeLabel}>Discount</Text>
                      <Text style={[styles.feeValue, { color: '#ef4444' }]}>-Rs. {discount}</Text>
                    </View>
                    <View style={styles.feeTotalRow}>
                      <Text style={styles.feeTotalLabel}>Total</Text>
                      <Text style={styles.feeTotalValue}>
                        {formatCurrency(Math.max(0, Number(wasteFee) + Number(laborFee) + Number(vehicleFee) - Number(discount)))}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.recipientBanner}>
                    <Text style={styles.recipientText}>
                      Invoice will be sent to {selectedTask.user.name}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.primaryButton, submittingInvoice && styles.buttonDisabled]}
                    disabled={submittingInvoice}
                    onPress={handleGenerateInvoice}
                  >
                    {submittingInvoice ? (
                      <Animated.View style={{ transform: [{ rotate: rotation }] }}>
                        <Feather name="loader" size={18} color={COLORS.white} />
                      </Animated.View>
                    ) : (
                      <Text style={styles.primaryButtonText}>Generate & Send Invoice</Text>
                    )}
                  </TouchableOpacity>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={paymentVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View style={styles.sheetIcon}>
                <Feather name="credit-card" size={18} color={COLORS.primaryDark} />
              </View>
              <View style={styles.sheetTitleWrap}>
                <Text style={styles.sheetTitle}>Complete Payment</Text>
                <Text style={styles.sheetSubtitle}>{paymentInvoice?.invoiceId}</Text>
              </View>
              <TouchableOpacity onPress={() => setPaymentVisible(false)}>
                <Feather name="x" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.amountBanner}>
              <Text style={styles.amountLabel}>Total Due</Text>
              <Text style={styles.amountValue}>{formatCurrency(totalDue)}</Text>
            </View>

            {paymentSuccess ? (
              <View style={styles.successWrap}>
                <Animated.View style={[styles.successIcon, { transform: [{ scale: successScale }] }]}>
                  <Feather name="check" size={22} color={COLORS.white} />
                </Animated.View>
                <Text style={styles.successTitle}>Payment Successful!</Text>
                <Text style={styles.successSub}>{formatCurrency(totalDue)} · {paymentInvoice?.invoiceId}</Text>
              </View>
            ) : (
              <View>
                <LinearGradient colors={cardGradient} style={styles.cardPreview}>
                  <View style={styles.cardPreviewRow}>
                    <View style={styles.cardChip} />
                    <Text style={styles.cardNetwork}>{cardType.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.cardNumberPreview}>
                    {cardNumber || '•••• •••• •••• ••••'}
                  </Text>
                  <View style={styles.cardPreviewRow}>
                    <Text style={styles.cardLabel}>{cardName.toUpperCase() || 'CARDHOLDER'}</Text>
                    <Text style={styles.cardLabel}>{cardExpiry || 'MM/YY'}</Text>
                  </View>
                </LinearGradient>

                <View style={styles.formGroup}>
                  <Text style={styles.inputLabel}>Cardholder Name</Text>
                  <TextInput
                    style={[styles.input, focusedField === 'cardName' && styles.inputFocused]}
                    value={cardName}
                    onChangeText={setCardName}
                    onFocus={() => setFocusedField('cardName')}
                    onBlur={() => setFocusedField(null)}
                    maxLength={60}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.inputLabel}>Card Number</Text>
                  <View style={styles.inputWithIcon}>
                    <TextInput
                      style={[styles.input, styles.inputFlex, focusedField === 'cardNumber' && styles.inputFocused]}
                      value={cardNumber}
                      onChangeText={(value) => setCardNumber(formatCardNumber(value))}
                      onFocus={() => setFocusedField('cardNumber')}
                      onBlur={() => setFocusedField(null)}
                      keyboardType="numeric"
                      maxLength={19}
                    />
                    <Feather name="credit-card" size={16} color={COLORS.textMuted} />
                  </View>
                </View>

                <View style={styles.rowFields}>
                  <View style={styles.rowField}>
                    <Text style={styles.inputLabel}>Expiry</Text>
                    <TextInput
                      style={[styles.input, focusedField === 'cardExpiry' && styles.inputFocused]}
                      value={cardExpiry}
                      onChangeText={(value) => setCardExpiry(formatExpiry(value))}
                      onFocus={() => setFocusedField('cardExpiry')}
                      onBlur={() => setFocusedField(null)}
                      keyboardType="numeric"
                      maxLength={5}
                    />
                  </View>
                  <View style={styles.rowField}>
                    <Text style={styles.inputLabel}>CVV</Text>
                    <TextInput
                      style={[styles.input, focusedField === 'cardCvv' && styles.inputFocused]}
                      value={cardCvv}
                      onChangeText={setCardCvv}
                      onFocus={() => setFocusedField('cardCvv')}
                      onBlur={() => setFocusedField(null)}
                      keyboardType="numeric"
                      secureTextEntry
                      maxLength={4}
                    />
                  </View>
                </View>

                <View style={styles.securityRow}>
                  <Feather name="check-circle" size={14} color={COLORS.primaryDark} />
                  <Text style={styles.securityText}>Payments are encrypted and secure</Text>
                </View>

                <TouchableOpacity
                  style={[styles.primaryButton, processingPayment && styles.buttonDisabled]}
                  disabled={processingPayment}
                  onPress={handlePayment}
                >
                  {processingPayment ? (
                    <View style={styles.processingRow}>
                      <Animated.View style={{ transform: [{ rotate: rotation }] }}>
                        <Feather name="loader" size={16} color={COLORS.white} />
                      </Animated.View>
                      <Text style={styles.primaryButtonText}>Processing Payment…</Text>
                    </View>
                  ) : (
                    <Text style={styles.primaryButtonText}>Pay {formatCurrency(totalDue)}</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => setPaymentVisible(false)}>
                  <Text style={styles.secondaryButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingVertical: 12,
    paddingHorizontal: 20,
    zIndex: 20,
  },
  bannerSuccess: {
    backgroundColor: COLORS.successBg,
  },
  bannerError: {
    backgroundColor: COLORS.errorBg,
  },
  bannerTextSuccess: {
    color: COLORS.successText,
    fontWeight: '600',
  },
  bannerTextError: {
    color: COLORS.errorText,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 20,
    gap: 16,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  headerSubtitle: {
    fontSize: 15,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  backButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  refreshButton: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 10,
  },
  statsRow: {
    marginTop: 8,
  },
  statCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    marginRight: 12,
  },
  statCardWide: {
    width: 240,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconGreen: {
    backgroundColor: 'rgba(16,185,129,0.15)',
  },
  statIconAmber: {
    backgroundColor: 'rgba(245,158,11,0.15)',
  },
  statIconBlue: {
    backgroundColor: 'rgba(59,130,246,0.15)',
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.primaryDark,
  },
  toggleButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  panel: {
    overflow: 'hidden',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  stepBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  stepBadgeText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 14,
  },
  stepTextWrap: {
    flex: 1,
    gap: 4,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  stepSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.successBg,
    marginBottom: 12,
  },
  infoBannerText: {
    fontSize: 12,
    color: COLORS.successText,
  },
  taskList: {
    gap: 10,
    marginBottom: 16,
  },
  taskCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    padding: 16,
    flexDirection: 'row',
    gap: 16,
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  taskCardSelected: {
    backgroundColor: COLORS.successBg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  taskContent: {
    flex: 1,
    gap: 4,
  },
  taskId: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  taskMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  stepBlock: {
    gap: 12,
  },
  pickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  pickerItem: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: COLORS.white,
  },
  pickerItemActive: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.primary,
  },
  pickerText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  pickerTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  panel: {
    overflow: 'hidden',
    paddingBottom: 10,
  },
  inputGrid: {
    gap: 16,
    marginVertical: 10,
  },
  inputBlock: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
    opacity: 0.8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.border,
    padding: 11,
    fontSize: 14,
    color: COLORS.textDark,
    backgroundColor: COLORS.white,
  },
  inputFocused: {
    borderColor: COLORS.primary,
    backgroundColor: '#fff',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  feeBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
    gap: 12,
    backgroundColor: '#f9fafb',
    marginVertical: 12,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    borderStyle: 'dashed',
    paddingBottom: 6,
  },
  feeLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  feeValue: {
    fontSize: 12,
    color: COLORS.textDark,
  },
  feeTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  feeTotalLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  feeTotalValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  recipientBanner: {
    backgroundColor: COLORS.lightBg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    padding: 10,
  },
  recipientText: {
    fontSize: 12,
    color: COLORS.primaryDark,
  },
  primaryButton: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  invoiceList: {
    gap: 12,
    marginTop: 12,
  },
  invoiceCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    gap: 6,
  },
  invoiceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  invoiceId: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPaid: {
    backgroundColor: 'rgba(16,185,129,0.1)',
  },
  statusUnpaid: {
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  statusTextPaid: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '700',
  },
  statusTextUnpaid: {
    fontSize: 11,
    color: '#ef4444',
    fontWeight: '700',
  },
  invoiceMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  invoiceTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  invoiceActions: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.primaryDark,
  },
  payButtonText: {
    color: COLORS.primaryDark,
    fontWeight: '600',
    fontSize: 12,
  },
  awaitingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  awaitingText: {
    fontSize: 12,
    color: COLORS.amber,
    fontWeight: '600',
  },
  paidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  paidText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  centered: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  errorText: {
    color: COLORS.errorText,
    fontSize: 13,
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  retryButtonText: {
    color: COLORS.primaryDark,
    fontWeight: '600',
    fontSize: 12,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '92%',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#d1d5db',
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sheetIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitleWrap: {
    flex: 1,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  amountBanner: {
    backgroundColor: COLORS.lightBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  amountLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  amountValue: {
    color: COLORS.primaryDark,
    fontSize: 22,
    fontWeight: '700',
  },
  cardPreview: {
    borderRadius: 14,
    padding: 20,
    marginBottom: 16,
    gap: 12,
  },
  cardPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardChip: {
    width: 34,
    height: 26,
    borderRadius: 5,
    backgroundColor: '#d4a017',
  },
  cardNetwork: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 12,
  },
  cardNumberPreview: {
    color: COLORS.white,
    fontSize: 18,
    letterSpacing: 1.2,
    fontFamily: 'monospace',
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
  },
  formGroup: {
    marginBottom: 12,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputFlex: {
    flex: 1,
  },
  rowFields: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 12,
  },
  rowField: {
    flex: 1,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  securityText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secondaryButton: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.primaryDark,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  successWrap: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 10,
  },
  successIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.successText,
  },
  successSub: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
});
