import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';

interface RegisterVehicleModalProps {
  visible: boolean;
  onClose: () => void;
  onRegister: (vehicle: any) => void;
}

const VEHICLE_TYPES = [
  'Compactor Truck',
  'Mini Loader',
  'Roll-Off Truck',
  'Flatbed Truck',
  'Water Tanker',
  'Other',
];

const FUEL_TYPES = ['Diesel', 'Electric', 'CNG'];

export default function RegisterVehicleModal({
  visible,
  onClose,
  onRegister,
}: RegisterVehicleModalProps) {
  const [vehicleId] = useState(`VEH-${Math.floor(1000 + Math.random() * 9000)}`);
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Compactor Truck');
  const [fuel, setFuel] = useState('Diesel');
  const [capacity, setCapacity] = useState('8');
  const [driver, setDriver] = useState('');

  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showFuelDropdown, setShowFuelDropdown] = useState(false);

  const handleRegister = () => {
    onRegister({
      vehicleId,
      name: `${vehicleType} ${plateNumber}`,
      registrationNumber: plateNumber,
      type: vehicleType,
      fuelType: fuel,
      capacity,
      driver,
    });
    onClose();
  };

  const Dropdown = ({
    label,
    value,
    options,
    visible,
    onToggle,
    onSelect,
  }: {
    label: string;
    value: string;
    options: string[];
    visible: boolean;
    onToggle: () => void;
    onSelect: (option: string) => void;
  }) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.dropdownTrigger}
        onPress={onToggle}
        activeOpacity={0.7}
      >
        <Text style={styles.dropdownValue}>{value}</Text>
        <Feather name="chevron-down" size={18} color="#666" />
      </TouchableOpacity>
      {visible && (
        <View style={styles.dropdownMenu}>
          <ScrollView bounces={false} nestedScrollEnabled={true}>
            {options.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.dropdownOption,
                  option === value && styles.dropdownOptionSelected,
                ]}
                onPress={() => {
                  onSelect(option);
                  onToggle();
                }}
              >
                <Text
                  style={[
                    styles.dropdownOptionText,
                    option === value && styles.dropdownOptionTextSelected,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={() => {
        setShowTypeDropdown(false);
        setShowFuelDropdown(false);
      }}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerTitleContainer}>
                  <View style={styles.iconBox}>
                    <Text style={styles.truckEmoji}>🚚</Text>
                  </View>
                  <View style={styles.titleTexts}>
                    <Text style={styles.title}>Register Vehicle</Text>
                    <Text style={styles.subtitle}>Add a new vehicle to the fleet</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Feather name="x" size={20} color="#666" />
                </TouchableOpacity>
              </View>

              <View style={styles.divider} />

              <ScrollView
                style={styles.form}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                {/* Row 1 */}
                <View style={styles.row}>
                  <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>VEHICLE ID</Text>
                    <View style={[styles.input, styles.readOnlyInput]}>
                      <Text style={styles.vehicleIdText}>{vehicleId}</Text>
                    </View>
                  </View>
                  <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>PLATE NUMBER</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. WP-CAD-0001"
                      placeholderTextColor="#9ca3af"
                      value={plateNumber}
                      onChangeText={setPlateNumber}
                    />
                  </View>
                </View>

                {/* Row 2 */}
                <View style={[styles.row, { zIndex: 100 }]}>
                  <Dropdown
                    label="TYPE"
                    value={vehicleType}
                    options={VEHICLE_TYPES}
                    visible={showTypeDropdown}
                    onToggle={() => {
                      setShowTypeDropdown(!showTypeDropdown);
                      setShowFuelDropdown(false);
                    }}
                    onSelect={setVehicleType}
                  />
                  <Dropdown
                    label="FUEL"
                    value={fuel}
                    options={FUEL_TYPES}
                    visible={showFuelDropdown}
                    onToggle={() => {
                      setShowFuelDropdown(!showFuelDropdown);
                      setShowTypeDropdown(false);
                    }}
                    onSelect={setFuel}
                  />
                </View>

                {/* Row 3 */}
                <View style={styles.row}>
                  <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>CAPACITY (T)</Text>
                    <TextInput
                      style={styles.input}
                      value={capacity}
                      onChangeText={setCapacity}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>DRIVER</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Full name"
                      placeholderTextColor="#9ca3af"
                      value={driver}
                      onChangeText={setDriver}
                    />
                  </View>
                </View>
              </ScrollView>

              {/* Footer Buttons */}
              <View style={styles.footer}>
                <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
                  <Text style={styles.registerButtonText}>Register</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingBottom: 16,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  truckEmoji: {
    fontSize: 24,
  },
  titleTexts: {
    gap: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginHorizontal: 0,
  },
  form: {
    padding: 24,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
    zIndex: 1,
  },
  fieldContainer: {
    flex: 1,
    gap: 8,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#fff',
  },
  readOnlyInput: {
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
  },
  vehicleIdText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D5A27',
  },
  dropdownTrigger: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  dropdownValue: {
    fontSize: 15,
    color: '#111827',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 76,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 1000,
    maxHeight: 160,
    overflow: 'hidden',
  },
  dropdownOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownOptionSelected: {
    backgroundColor: '#EBF5EB',
  },
  dropdownOptionText: {
    fontSize: 14,
    color: '#374151',
  },
  dropdownOptionTextSelected: {
    color: '#2D5A27',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    padding: 24,
    paddingTop: 0,
    marginBottom: Platform.OS === 'ios' ? 10 : 0,
  },
  cancelButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minWidth: 100,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  registerButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#2D4A31',
    minWidth: 120,
    alignItems: 'center',
  },
  registerButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
