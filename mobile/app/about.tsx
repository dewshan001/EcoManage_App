import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const COLORS = {
  primary: '#16a34a',
  primaryBright: '#00e64d',
  lightBg: '#f0fdf4',
  textDark: '#111827',
  textMuted: '#6b7280',
  white: '#ffffff',
  amber: '#f59e0b',
};

const STATS = [
  { icon: 'leaf', value: '48k+', label: 'Cleanups Completed' },
  { icon: 'recycle', value: '310', label: 'Active Teams' },
  { icon: 'map-marker-radius', value: '27', label: 'Cities Covered' },
  { icon: 'clock-time-four-outline', value: '24/7', label: 'Rapid Response' },
];

const CORE_VALUES = [
  { icon: 'hand-heart', title: 'Community First', body: 'Built around citizen reporting and local impact.' },
  { icon: 'shield-check', title: 'Accountability', body: 'Every report is tracked end-to-end with transparency.' },
  { icon: 'sprout', title: 'Sustainability', body: 'Long-term waste prevention over short-term fixes.' },
  { icon: 'chart-line', title: 'Smart Operations', body: 'Data-driven cleanup routes and resource planning.' },
];

const TIMELINE = [
  { year: '2022', title: 'EcoManage Launch', body: 'Piloted the first smart cleanup tracking system.' },
  { year: '2024', title: 'City Partnerships', body: 'Scaled to multiple municipalities across Sri Lanka.' },
  { year: '2026', title: 'Community Intelligence', body: 'AI-assisted routing and citizen engagement tools.' },
  { year: '2027', title: 'National Expansion', body: 'Planned rollout to every province nationwide.' },
];

const CHANGE_ACTIONS = [
  { icon: 'account-group-outline', title: 'Join a Cleanup', body: 'Volunteer with local teams and community drives.' },
  { icon: 'bell-ring-outline', title: 'Report Issues', body: 'Log waste hotspots for rapid response crews.' },
  { icon: 'lightbulb-on-outline', title: 'Share Ideas', body: 'Submit sustainability ideas for your neighborhood.' },
];

export default function AboutScreen() {
  const router = useRouter();
  const fadeAnimations = useRef(
    Array.from({ length: 6 }, () => new Animated.Value(0))
  ).current;

  useEffect(() => {
    const animations = fadeAnimations.map((anim) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      })
    );

    Animated.stagger(120, animations).start();
  }, [fadeAnimations]);

  const animatedSections = useMemo(
    () =>
      fadeAnimations.map((anim) => ({
        opacity: anim,
        transform: [
          {
            translateY: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [16, 0],
            }),
          },
        ],
      })),
    [fadeAnimations]
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable
        onPress={() => router.navigate('/(tabs)')}
        style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
        accessibilityRole="button"
        accessibilityLabel="Back to home">
        <Ionicons name="chevron-back" size={18} color={COLORS.textDark} />
        <Text style={styles.backButtonText}>Back to Home</Text>
      </Pressable>
      <Animated.View style={[styles.section, animatedSections[0]]}>
        <LinearGradient
          colors={['#dff7e8', '#f3fff8']}
          style={styles.heroCard}
        >
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>WHO WE ARE</Text>
          </View>
          <Text style={styles.heroTitle}>
            EcoManage builds a <Text style={styles.heroTitleAccent}>Greener Tomorrow</Text>
          </Text>
          <Text style={styles.heroSubtitle}>
            We connect communities, cleanup teams, and city leaders to eliminate waste faster and
            keep neighborhoods healthy.
          </Text>
        </LinearGradient>
      </Animated.View>

      <Animated.View style={[styles.section, animatedSections[1]]}>
        <Text style={styles.sectionTitle}>Impact Stats</Text>
        <View style={styles.statsGrid}>
          {STATS.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <MaterialCommunityIcons name={stat.icon} size={22} color={COLORS.primary} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.section, animatedSections[2]]}>
        <Text style={styles.sectionTitle}>Mission & Vision</Text>
        <View style={[styles.infoCard, styles.missionCard]}>
          <View style={styles.infoHeader}>
            <Ionicons name="leaf-outline" size={22} color={COLORS.primary} />
            <Text style={styles.infoTitle}>Mission</Text>
          </View>
          <Text style={styles.infoBody}>
            Empower communities with real-time tools that remove waste quickly and protect local
            ecosystems.
          </Text>
          <View style={styles.checklist}>
            <View style={styles.checkItem}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />
              <Text style={styles.checkText}>Rapid cleanup coordination</Text>
            </View>
            <View style={styles.checkItem}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />
              <Text style={styles.checkText}>Community reporting loop</Text>
            </View>
          </View>
        </View>

        <View style={[styles.infoCard, styles.visionCard]}>
          <View style={styles.infoHeader}>
            <Ionicons name="sparkles-outline" size={22} color={COLORS.amber} />
            <Text style={styles.infoTitle}>Vision</Text>
          </View>
          <Text style={styles.infoBody}>
            Build the most trusted waste management network in South Asia through smart systems and
            sustainable habits.
          </Text>
          <View style={styles.checklist}>
            <View style={styles.checkItem}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.amber} />
              <Text style={styles.checkText}>Zero illegal dumping</Text>
            </View>
            <View style={styles.checkItem}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.amber} />
              <Text style={styles.checkText}>Circular economy adoption</Text>
            </View>
          </View>
        </View>
      </Animated.View>

      <Animated.View style={[styles.section, animatedSections[3]]}>
        <Text style={styles.sectionTitle}>Core Values</Text>
        <View style={styles.valuesGrid}>
          {CORE_VALUES.map((value) => (
            <View key={value.title} style={styles.valueCard}>
              <MaterialCommunityIcons name={value.icon} size={22} color={COLORS.primary} />
              <Text style={styles.valueTitle}>{value.title}</Text>
              <Text style={styles.valueBody}>{value.body}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.section, animatedSections[4]]}>
        <Text style={styles.sectionTitle}>Journey Timeline</Text>
        <View style={styles.timelineWrap}>
          <View style={styles.timelineLine} />
          {TIMELINE.map((item) => {
            const isActive = item.year === '2026';
            const isFuture = item.year === '2027';
            return (
              <View key={item.year} style={styles.timelineItem}>
                <View
                  style={[
                    styles.timelineDot,
                    isActive && styles.timelineDotActive,
                    isFuture && styles.timelineDotFuture,
                  ]}
                />
                <View style={styles.timelineContent}>
                  <View style={styles.yearBadge}>
                    <Text style={styles.yearText}>{item.year}</Text>
                  </View>
                  <Text style={styles.timelineTitle}>{item.title}</Text>
                  <Text style={styles.timelineBody}>{item.body}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </Animated.View>

      <Animated.View style={[styles.section, animatedSections[5]]}>
        <Text style={styles.sectionTitle}>Be Part of the Change</Text>
        <View style={styles.changeList}>
          {CHANGE_ACTIONS.map((action) => (
            <View key={action.title} style={styles.changeCard}>
              <MaterialCommunityIcons name={action.icon} size={22} color={COLORS.primary} />
              <View style={styles.changeTextWrap}>
                <Text style={styles.changeTitle}>{action.title}</Text>
                <Text style={styles.changeBody}>{action.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBg,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    gap: 32,
  },
  backButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  backButtonPressed: {
    opacity: 0.7,
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  section: {
    gap: 16,
  },
  heroCard: {
    borderRadius: 20,
    padding: 20,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(22,163,74,0.15)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },
  heroBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: 10,
  },
  heroTitleAccent: {
    color: COLORS.primary,
  },
  heroSubtitle: {
    fontSize: 15,
    color: COLORS.textMuted,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    gap: 6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    borderLeftWidth: 4,
  },
  missionCard: {
    borderLeftColor: COLORS.primary,
  },
  visionCard: {
    borderLeftColor: COLORS.amber,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  infoBody: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginBottom: 12,
  },
  checklist: {
    gap: 8,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  valuesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  valueCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    gap: 8,
  },
  valueTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  valueBody: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  timelineWrap: {
    position: 'relative',
    paddingLeft: 18,
    gap: 18,
  },
  timelineLine: {
    position: 'absolute',
    left: 7,
    top: 6,
    bottom: 6,
    width: 2,
    backgroundColor: 'rgba(22,163,74,0.35)',
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginTop: 6,
  },
  timelineDotActive: {
    backgroundColor: COLORS.primary,
  },
  timelineDotFuture: {
    borderStyle: 'dashed',
    backgroundColor: COLORS.white,
  },
  timelineContent: {
    flex: 1,
    gap: 6,
  },
  yearBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  yearText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  timelineBody: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  changeList: {
    gap: 12,
  },
  changeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    gap: 12,
  },
  changeTextWrap: {
    flex: 1,
    gap: 4,
  },
  changeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  changeBody: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
});
