import { safeRemoveItem } from '@/utils/safe-storage';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
    Dimensions,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
const { height } = Dimensions.get('window');

const BRAND = {
  primary: '#386641',
  primaryHover: '#294c30',
  bg: '#faf9f6',
  textDark: '#2c352b',
  textMid: '#4a5448',
  textLight: '#768074',
  highlight: '#a8d5a2',
  pillGray: '#f0f0ee',
};

const STATS = [
  { value: '4,820+', label: 'Tonnes Collected' },
  { value: '312', label: 'Active Workers' },
  { value: '99.2%', label: 'Reports Resolved' },
  { value: '15', label: 'Municipalities Onboarded' },
  { value: '24/7', label: 'Live Monitoring' },
  { value: '48h', label: 'Avg. Resolution Time' },
];

const IMPACT_METRICS = [
  {
    icon: '🌱',
    value: '24/7',
    label: 'Community Care Reporting',
    description: 'Round-the-clock eco-issue submission',
  },
  {
    icon: '🌿',
    value: '100%',
    label: 'Ecological Traceability',
    description: 'Tracking the lifecycle of every reported concern',
  },
  {
    icon: '⏱️',
    value: '48h',
    label: 'Rapid Restoration',
    description: 'From report to pristine space in under two days',
  },
  {
    icon: '🌻',
    value: '4.9★',
    label: 'Resident Harmony',
    description: 'Consistently high praise from local communities',
  },
];

const LIFECYCLE = [
  {
    step: '01',
    icon: '🌱',
    title: 'Community Care Reporting',
    body: 'Citizens flag environmental anomalies via an intuitive mobile interface.',
    tag: 'Community Root',
    image:
      'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=800&auto=format&fit=crop',
  },
  {
    step: '02',
    icon: '🌿',
    title: 'Local Review & Triage',
    body: 'Administrators parse incoming reports and trigger restoration tasks.',
    tag: 'Growth Layer',
    image:
      'https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?q=80&w=800&auto=format&fit=crop',
  },
  {
    step: '03',
    icon: '🌍',
    title: 'Restoration & Preservation',
    body: 'Specialized teams are guided through urban centers to clear and restore affected areas.',
    tag: 'Canopy Layer',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop',
  },
];

const ECO_FEATURES = [
  {
    icon: '🌻',
    title: 'Community Awareness Network',
    description: 'Educational portals and localized broadcast tools to foster civic engagement.',
    badge: 'Popular',
  },
  {
    icon: '🧑‍🌾',
    title: 'Ecological Teams',
    description: 'Granular attendance modules, shift scheduling, and task accountability metrics.',
  },
  {
    icon: '💧',
    title: 'Seamless Contributions',
    description: 'Accessible funding streams managing subscriptions and donations.',
  },
  {
    icon: '🧭',
    title: 'Eco-Tracking',
    description:
      'Live location tracking for all ecological field workers on an interactive municipal grid.',
  },
  {
    icon: '🍃',
    title: 'Organic Updates',
    description: 'Push and SMS alerts keeping residents informed of cleanup schedules.',
  },
  {
    icon: '🌳',
    title: 'Root-Level Sustainability Insights',
    description: 'Deep-dive analytics on restoration efficiency and community scheduling.',
    badge: 'New Hub',
    image:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1200&auto=format&fit=crop',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'EcoManage transformed how our municipality handles waste. The real-time dashboard alone saved us hundreds of hours.',
    name: 'Chaminda Perera',
    role: 'Municipal Director, Colombo West',
    initials: 'CP',
  },
  {
    quote: 'I reported a dumping site near our school at 9 PM. By morning it was cleared.',
    name: 'Dilani Jayasinghe',
    role: 'Resident, Moratuwa',
    initials: 'DJ',
  },
  {
    quote: 'The route optimization cut our fuel costs by 22% in the first month.',
    name: 'Roshan Fernando',
    role: 'Fleet Manager, Gampaha District',
    initials: 'RF',
  },
];

const PARTNERS = [
  'Colombo MC',
  'Gampaha DC',
  'Kandy MC',
  'Matara MC',
  'Negombo UC',
  'Galle MC',
  'Ministry of Environment',
  'SLPA',
];

const FOOTER_LINKS = {
  platform: [
    { label: 'Dashboard', route: '/(tabs)' },
    { label: 'Schedules', route: '/(tabs)/explore' },
    { label: 'Report Issue', route: '/register' },
    { label: 'About Us', route: '/about' },
  ],
  resources: [
    { label: 'Documentation', route: '/docs' },
    { label: 'API Access', route: '/api' },
    { label: 'Community Blog', route: '/blog' },
    { label: 'Privacy Policy', route: '/privacy' },
  ],
};

export default function HomeScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const heroHeight = useMemo(() => height * 0.85, []);
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const { role, user, logout } = useAuth();

  const menuItems = useMemo(() => {
    const baseItems = [{ label: 'Home', icon: 'home-outline', route: '/(tabs)' }];
    
    if (role === 'admin') {
      return [
        ...baseItems,
        { label: 'Dispatch', icon: 'paper-plane-outline', route: '/operations' },
        { label: 'Review & Tasks', icon: 'clipboard-outline', route: '/review' },
        { label: 'Vehicles', icon: 'bus-outline', route: '/vehicles' },
        { label: 'Workers', icon: 'people-outline', route: '/workers' },
        { label: 'Managers', icon: 'briefcase-outline', route: '/managers' },
        { label: 'Users', icon: 'person-outline', route: '/users' },
        { label: 'Billing', icon: 'card-outline', route: '/billing' },
      ];
    } else if (role === 'manager') {
      return [
        ...baseItems,
        { label: 'Dispatch', icon: 'paper-plane-outline', route: '/operations' },
        { label: 'Manager Panel', icon: 'shield-checkmark-outline', route: '/(tabs)/manager' },
        { label: 'Vehicles', icon: 'bus-outline', route: '/vehicles' },
        { label: 'Workers', icon: 'people-outline', route: '/workers' },
        { label: 'Billing', icon: 'card-outline', route: '/billing' },
      ];
    } else if (role === 'worker') {
      return [
        ...baseItems,
        { label: 'My Tasks', icon: 'clipboard-outline', route: '/(tabs)/worker' },
        { label: 'Profile', icon: 'person-outline', route: '/(tabs)/profile' },
      ];
    } else {
      return [
        ...baseItems,
        { label: 'Dashboard', icon: 'grid-outline', route: '/(tabs)/dashboard' },
        { label: 'About', icon: 'information-circle-outline', route: '/about' },
        { label: 'Contact', icon: 'call-outline', route: '/contact' },
      ];
    }
  }, [role]);

  const navigateSafe = (route: string) => {
    try {
      router.push(route as never);
    } catch {
      router.push('/modal');
    }
  };

  return (
    <View style={styles.screenContainer}>
      <Pressable
        onPress={() => setMenuOpen(true)}
        style={({ pressed }) => [
          styles.menuButton,
          { top: insets.top + 10 },
          pressed && styles.menuButtonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Open menu">
        <View style={styles.menuIconWrap}>
          <View style={styles.menuLine} />
          <View style={styles.menuLine} />
          <View style={styles.menuLine} />
        </View>
      </Pressable>
      {menuOpen ? (
        <View style={styles.menuOverlay}>
          <Pressable
            style={styles.menuBackdrop}
            onPress={() => setMenuOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close menu"
          />
          <View style={[styles.menuPanel, { paddingTop: insets.top + 18 }]}
            accessibilityRole="menu">
            <Text style={styles.menuTitle}>Menu</Text>
            <View style={styles.menuList}>
              {menuItems.map((item) => (
                <Pressable
                  key={item.label}
                  style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                  onPress={() => {
                    setMenuOpen(false);
                    navigateSafe(item.route);
                  }}>
                  <View style={styles.menuItemRow}>
                    <Ionicons name={item.icon} size={20} color={BRAND.textDark} />
                    <Text style={styles.menuItemText}>{item.label}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
            {role !== 'guest' ? (
              <View style={styles.menuFooter}>
                <Pressable
                  style={({ pressed }) => [styles.menuLogout, pressed && styles.menuItemPressed]}
                  onPress={async () => {
                    setMenuOpen(false);
                    await logout();
                    router.replace('/login');
                  }}>
                  <View style={styles.menuItemRow}>
                    <Ionicons name="log-out-outline" size={20} color={BRAND.textDark} />
                    <Text style={styles.menuItemText}>Logout</Text>
                  </View>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}
      <Pressable
        onPress={() => router.push(user ? '/(tabs)/dashboard' : '/login')}
        style={({ pressed }) => [
          styles.signInButton,
          { top: insets.top + 10 },
          pressed && styles.signInButtonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={user ? "Go to Dashboard" : "Sign in"}>
        <View style={styles.signInIconWrap}>
          {user?.profilePicture ? (
            <Image 
              source={{ uri: user.profilePicture }} 
              style={styles.userIconImage} 
            />
          ) : (
            <Ionicons name="person-outline" size={20} color="#ffffff" />
          )}
        </View>
      </Pressable>
      <ScrollView
        ref={scrollRef}
        bounces
        showsVerticalScrollIndicator={false}
        style={styles.screen}
        contentContainerStyle={styles.screenContent}>
      {/* ─── HERO ─── */}
      <Animated.View entering={FadeInUp.duration(650)} style={[styles.hero, { height: heroHeight }]}>
        <Image
          source={{
            uri: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=2000&auto=format&fit=crop',
          }}
          style={styles.heroImage}
          contentFit="cover"
        />
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.6)']} style={styles.heroOverlay} />

        <View style={styles.heroContent}>
          <View style={styles.heroBadgePill}>
            <Text style={styles.heroBadgeText}>🌱 Sustainable Eco-Management — Sri Lanka</Text>
          </View>

          <Text style={styles.heroTitle}>
            Nurturing Cities Through <Text style={styles.heroTitleHighlight}>Sustainable Ecosystems.</Text>
          </Text>

          <Text style={styles.heroSubtitle}>
            A community-first initiative returning our urban spaces to nature.
          </Text>

          <View style={styles.heroButtonsRow}>
            <TouchableOpacity
              onPress={() => navigateSafe('/register')}
              activeOpacity={0.9}
              style={styles.reportButton}>
              <Text style={styles.reportButtonText}>Report an Issue</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => scrollRef.current?.scrollTo({ y: heroHeight + 60, animated: true })}
              activeOpacity={0.9}
              style={styles.exploreButton}>
              <Text style={styles.exploreButtonText}>Explore System →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.trustRow}>
            <Text style={styles.trustText}>✅ ISO 14001 Certified</Text>
            <Text style={styles.trustDivider}>|</Text>
            <Text style={styles.trustText}>🌍 15+ Municipalities</Text>
            <Text style={styles.trustDivider}>|</Text>
            <Text style={styles.trustText}>🏛️ Ministry Endorsed</Text>
            <Text style={styles.trustDivider}>|</Text>
            <Text style={styles.trustText}>🔒 GDPR Compliant</Text>
          </View>
        </View>
      </Animated.View>

      {/* ─── STATS TICKER ─── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.statsStrip}
        contentContainerStyle={styles.statsContainer}>
        {STATS.map((item, index) => (
          <View key={item.label} style={styles.statsItem}>
            <Text style={styles.statsValue}>{item.value}</Text>
            <Text style={styles.statsLabel}>{item.label}</Text>
            {index < STATS.length - 1 ? <View style={styles.statsDivider} /> : null}
          </View>
        ))}
      </ScrollView>

      {/* ─── IMPACT METRICS ─── */}
      <View style={styles.sectionWrap}>
        <Text style={styles.sectionTitle}>Impact at a Glance</Text>
        <View style={styles.impactGrid}>
          {IMPACT_METRICS.map((item, index) => (
            <Animated.View
              key={item.label}
              entering={FadeInUp.delay(index * 100).duration(500)}
              style={styles.impactCard}>
              <Text style={styles.impactIcon}>{item.icon}</Text>
              <Text style={styles.impactValue}>{item.value}</Text>
              <Text style={styles.impactLabel}>{item.label}</Text>
              <Text style={styles.impactDescription}>{item.description}</Text>
            </Animated.View>
          ))}
        </View>
      </View>

      {/* ─── HOW IT WORKS ─── */}
      <View style={styles.sectionWrap}>
        <Text style={styles.sectionTag}>THE PROCESS</Text>
        <Text style={styles.sectionHeader}>The EcoManage Lifecycle</Text>
        <Text style={styles.sectionSubtitle}>
          A transparent, high-efficiency pipeline from public reporting to operational resolution.
        </Text>

        {LIFECYCLE.map((item) => (
          <View key={item.step} style={styles.lifecycleCard}>
            <Image source={{ uri: item.image }} style={styles.lifecycleImage} contentFit="cover" />
            <View style={styles.lifecycleBadgeRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{item.step}</Text>
              </View>
              <View style={styles.tagBadge}>
                <Text style={styles.tagBadgeText}>{item.tag}</Text>
              </View>
            </View>
            <Text style={styles.lifecycleTitle}>
              {item.icon} {item.title}
            </Text>
            <Text style={styles.lifecycleBody}>{item.body}</Text>
            <View style={styles.lifecycleBottomLine} />
          </View>
        ))}
      </View>

      {/* ─── ECO FEATURES ─── */}
      <View style={styles.sectionWrap}>
        <Text style={styles.sectionTag}>ECO-PRACTICES</Text>
        <Text style={styles.sectionHeader}>Nurturing Our Environment</Text>

        {ECO_FEATURES.map((item) => (
          <View key={item.title} style={styles.featureCard}>
            <View style={styles.featureTopRow}>
              <Text style={styles.featureIcon}>{item.icon}</Text>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDescription}>{item.description}</Text>
              </View>
              {item.badge ? (
                <View style={styles.featureBadge}>
                  <Text style={styles.featureBadgeText}>{item.badge}</Text>
                </View>
              ) : null}
            </View>

            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.featureImage} contentFit="cover" />
            ) : null}
          </View>
        ))}
      </View>

      {/* ─── TESTIMONIALS ─── */}
      <View style={styles.sectionWrap}>
        <Text style={styles.sectionTag}>TESTIMONIALS</Text>
        <Text style={styles.sectionHeader}>Trusted by Communities</Text>

        {TESTIMONIALS.map((item) => (
          <View key={item.initials} style={styles.testimonialCard}>
            <Text style={styles.starsText}>★★★★★</Text>
            <Text style={styles.quoteText}>
              &quot;{item.quote}&quot;
            </Text>

            <View style={styles.personRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>{item.initials}</Text>
              </View>
              <View>
                <Text style={styles.personName}>{item.name}</Text>
                <Text style={styles.personRole}>{item.role}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* ─── PARTNERS STRIP ─── */}
      <View style={styles.sectionWrap}>
        <Text style={styles.partnerLabel}>TRUSTED BY MUNICIPALITIES & PARTNERS ACROSS SRI LANKA</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.partnerRow}>
          {PARTNERS.map((item) => (
            <View key={item} style={styles.partnerPill}>
              <Text style={styles.partnerPillText}>{item}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ─── CTA ─── */}
      <LinearGradient colors={[BRAND.primary, BRAND.primaryHover]} style={styles.ctaWrap}>
        <Text style={styles.ctaEmoji}>🌍</Text>
        <Text style={styles.ctaTitle}>Ready to Grow a Greener Future?</Text>
        <Text style={styles.ctaSubtitle}>
          Plant the seeds of sustainable management today and watch your community&apos;s ecological
          footprint shrink.
        </Text>

        <TouchableOpacity
          onPress={() => navigateSafe('/contact')}
          style={styles.ctaButton}
          activeOpacity={0.9}>
          <Text style={styles.ctaButtonText}>Contact Integration Team</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigateSafe('/about')} activeOpacity={0.9}>
          <Text style={styles.ctaLinkText}>Learn more about EcoManage →</Text>
        </TouchableOpacity>

        <View style={styles.ctaTrustRow}>
          <Text style={styles.ctaTrustText}>🛡️ Secure & Compliant</Text>
          <Text style={styles.ctaTrustDivider}>|</Text>
          <Text style={styles.ctaTrustText}>⚡ 30-Day Deployment</Text>
          <Text style={styles.ctaTrustDivider}>|</Text>
          <Text style={styles.ctaTrustText}>📞 24/7 Support</Text>
        </View>
      </LinearGradient>

      {/* ─── FOOTER ─── */}
      <View style={styles.footerWrap}>
        <Text style={styles.footerBrand}>EcoManage.</Text>
        <Text style={styles.footerTagline}>
          Engineering a pristine Sri Lanka through intelligent waste management.
        </Text>

        <View style={styles.socialRow}>
          {['𝕏', 'in', 'f'].map((icon) => (
            <Pressable key={icon} style={styles.socialButton}>
              <Text style={styles.socialIcon}>{icon}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.footerColumns}>
          <View style={styles.footerColumn}>
            <Text style={styles.footerColumnHeading}>Platform</Text>
            {FOOTER_LINKS.platform.map((item) => (
              <Pressable key={item.label} onPress={() => navigateSafe(item.route)}>
                <Text style={styles.footerLink}>{item.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.footerColumn}>
            <Text style={styles.footerColumnHeading}>Resources</Text>
            {FOOTER_LINKS.resources.map((item) => (
              <Pressable key={item.label} onPress={() => navigateSafe(item.route)}>
                <Text style={styles.footerLink}>{item.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.footerColumn}>
            <Text style={styles.footerColumnHeading}>Contact</Text>
            <Text style={styles.footerLink}>info@ecomanage.lk</Text>
            <Text style={styles.footerLink}>+94 11 234 5678</Text>
            <Text style={styles.footerLink}>Colombo 03, Sri Lanka</Text>
          </View>
        </View>

        <Text style={styles.footerBottom}>© 2025 EcoManage. All rights reserved.</Text>
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    position: 'relative',
  },
  menuOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 30,
    flexDirection: 'row',
  },
  menuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  menuPanel: {
    width: 240,
    backgroundColor: '#e8f1e6',
    paddingHorizontal: 18,
    paddingBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 6, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    flex: 1,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: BRAND.textMid,
    marginBottom: 14,
  },
  menuList: {
    gap: 2,
  },
  menuItem: {
    paddingVertical: 12,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  menuItemPressed: {
    backgroundColor: 'rgba(56,102,65,0.12)',
  },
  menuFooter: {
    marginTop: 'auto',
    paddingTop: 12,
  },
  menuLogout: {
    paddingVertical: 12,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  menuItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '700',
    color: BRAND.textDark,
  },
  menuButton: {
    position: 'absolute',
    left: 16,
    zIndex: 20,
  },
  menuButtonPressed: {
    opacity: 0.7,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(26,26,26,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  menuLine: {
    width: 16,
    height: 2.2,
    borderRadius: 2,
    backgroundColor: '#ffffff',
  },
  signInButton: {
    position: 'absolute',
    right: 16,
    zIndex: 20,
  },
  signInButtonPressed: {
    opacity: 0.75,
  },
  signInIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(26,26,26,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  userIconImage: {
    width: '100%',
    height: '100%',
    borderRadius: 17,
  },
  screen: {
    flex: 1,
    backgroundColor: BRAND.bg,
  },
  screenContent: {
    paddingBottom: 120,
  },
  hero: {
    width: '100%',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  heroContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  heroBadgePill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: 'rgba(255,255,255,0.65)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 14,
  },
  heroBadgeText: {
    color: BRAND.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 40,
    marginBottom: 10,
  },
  heroTitleHighlight: {
    color: BRAND.highlight,
  },
  heroSubtitle: {
    color: '#f4f4f4',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  heroButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  reportButton: {
    backgroundColor: BRAND.primary,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  reportButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  exploreButton: {
    borderColor: '#fff',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  exploreButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  trustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    rowGap: 4,
    columnGap: 4,
  },
  trustText: {
    color: '#fff',
    fontSize: 11,
    opacity: 0.96,
  },
  trustDivider: {
    color: '#fff',
    opacity: 0.8,
    marginHorizontal: 2,
  },
  statsStrip: {
    backgroundColor: BRAND.primary,
  },
  statsContainer: {
    paddingVertical: 16,
  },
  statsItem: {
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  statsValue: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
  },
  statsLabel: {
    color: '#cce5c8',
    fontSize: 12,
    marginTop: 2,
  },
  statsDivider: {
    position: 'absolute',
    right: 0,
    top: 5,
    bottom: 5,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  sectionWrap: {
    paddingHorizontal: 18,
    paddingTop: 24,
  },
  sectionTitle: {
    color: BRAND.textDark,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 16,
  },
  impactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  impactCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  impactIcon: {
    fontSize: 32,
    marginBottom: 6,
  },
  impactValue: {
    color: BRAND.primary,
    fontSize: 25,
    fontWeight: '800',
    marginBottom: 4,
  },
  impactLabel: {
    color: BRAND.textDark,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  impactDescription: {
    color: BRAND.textLight,
    fontSize: 12,
    lineHeight: 17,
  },
  sectionTag: {
    color: BRAND.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  sectionHeader: {
    color: BRAND.textDark,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  sectionSubtitle: {
    color: BRAND.textMid,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  lifecycleCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lifecycleImage: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    marginBottom: 10,
  },
  lifecycleBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stepBadge: {
    backgroundColor: BRAND.primary,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stepBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  tagBadge: {
    backgroundColor: BRAND.pillGray,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagBadgeText: {
    color: BRAND.textMid,
    fontWeight: '600',
    fontSize: 12,
  },
  lifecycleTitle: {
    color: BRAND.textDark,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  lifecycleBody: {
    color: BRAND.textLight,
    fontSize: 13,
    lineHeight: 19,
  },
  lifecycleBottomLine: {
    marginTop: 12,
    height: 1,
    backgroundColor: BRAND.primary,
    opacity: 0.3,
  },
  featureCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  featureTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  featureIcon: {
    fontSize: 28,
    lineHeight: 32,
  },
  featureTextWrap: {
    flex: 1,
  },
  featureTitle: {
    color: BRAND.textDark,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  featureDescription: {
    color: BRAND.textLight,
    fontSize: 13,
    lineHeight: 19,
  },
  featureBadge: {
    backgroundColor: BRAND.primary,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  featureBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  featureImage: {
    marginTop: 12,
    width: '100%',
    height: 145,
    borderRadius: 12,
  },
  testimonialCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  starsText: {
    color: '#dca726',
    fontSize: 17,
    letterSpacing: 1,
    marginBottom: 8,
  },
  quoteText: {
    color: BRAND.textMid,
    fontStyle: 'italic',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: BRAND.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  personName: {
    color: BRAND.textDark,
    fontSize: 14,
    fontWeight: '700',
  },
  personRole: {
    color: BRAND.textLight,
    fontSize: 12,
  },
  partnerLabel: {
    textAlign: 'center',
    color: BRAND.textLight,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  partnerRow: {
    paddingBottom: 2,
  },
  partnerPill: {
    backgroundColor: '#f0f0ee',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  partnerPillText: {
    color: BRAND.textDark,
    fontSize: 13,
    fontWeight: '600',
  },
  ctaWrap: {
    marginTop: 28,
    borderRadius: 20,
    marginHorizontal: 18,
    paddingHorizontal: 18,
    paddingVertical: 24,
    alignItems: 'center',
  },
  ctaEmoji: {
    fontSize: 44,
    marginBottom: 8,
  },
  ctaTitle: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 29,
    lineHeight: 34,
    fontWeight: '800',
    marginBottom: 8,
  },
  ctaSubtitle: {
    color: '#eaf3e8',
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },
  ctaButton: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  ctaButtonText: {
    color: BRAND.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  ctaLinkText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  ctaTrustRow: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    rowGap: 4,
  },
  ctaTrustText: {
    color: '#fff',
    fontSize: 11,
  },
  ctaTrustDivider: {
    color: '#fff',
    marginHorizontal: 5,
    opacity: 0.8,
  },
  footerWrap: {
    marginTop: 20,
    backgroundColor: BRAND.textDark,
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 26,
  },
  footerBrand: {
    color: '#fff',
    fontSize: 31,
    fontWeight: '800',
  },
  footerTagline: {
    color: '#d0d7cf',
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    marginBottom: 16,
  },
  socialButton: {
    width: 35,
    height: 35,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#556055',
  },
  socialIcon: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  footerColumns: {
    flexDirection: 'column',
    gap: 14,
  },
  footerColumn: {
    gap: 4,
  },
  footerColumnHeading: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 3,
  },
  footerLink: {
    color: '#d0d7cf',
    fontSize: 13,
    lineHeight: 18,
  },
  footerBottom: {
    marginTop: 18,
    color: '#a5afa4',
    textAlign: 'center',
    fontSize: 12,
  },
});
