import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LoginScreen } from './src/screens/LoginScreen';
import { JobsScreen } from './src/screens/JobsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { RequiredDocumentGates } from './src/components/RequiredDocumentGates';
import { TapToPayLaunch } from './src/components/TapToPayLaunch';
import { registerDevicePushToken } from './src/lib/pushNotifications';
import { fetchMyDisplayName, supabase } from './src/lib/supabase';
import { JobsTabIcon, MeTabIcon } from './src/components/ContactIcons';
import { colors } from './src/theme/colors';

type TabId = 'jobs' | 'settings';

const TABS: { id: TabId; label: string; title: string; Icon: typeof JobsTabIcon }[] = [
  { id: 'jobs', label: 'Jobs', title: 'Jobs', Icon: JobsTabIcon },
  { id: 'settings', label: 'Settings', title: 'Settings', Icon: MeTabIcon },
];

function todayLabel(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Root />
    </SafeAreaProvider>
  );
}

function Root() {
  const [authReady, setAuthReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setIsAuthenticated(Boolean(data.session?.user));
      setAuthReady(true);
      if (data.session?.user) void registerDevicePushToken('tech');
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session?.user));
      setAuthReady(true);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!authReady) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={colors.brand.soft} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginScreen
        onLogin={() => {
          setIsAuthenticated(true);
          void registerDevicePushToken('tech');
        }}
      />
    );
  }

  return (
    <TechShell
      onSignOut={async () => {
        await supabase.auth.signOut();
        setIsAuthenticated(false);
      }}
    />
  );
}

function TechShell({ onSignOut }: { onSignOut: () => Promise<void> }) {
  // Android draws edge-to-edge, so the header and tab bar pad themselves by
  // the real status-bar / gesture-bar insets instead of relying on iOS-only
  // SafeAreaView. This is what fixes the header sitting under the clock.
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabId>('jobs');
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [documentsVersion, setDocumentsVersion] = useState(0);

  useEffect(() => {
    void fetchMyDisplayName().then(setDisplayName).catch(() => setDisplayName(null));
  }, []);

  const bumpDocuments = () => setDocumentsVersion((n) => n + 1);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 10, paddingLeft: insets.left + 16, paddingRight: insets.right + 16 }]}>
        <Image source={require('./assets/logo.png')} style={styles.headerLogo} />
        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {TABS.find((t) => t.id === activeTab)?.title}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {todayLabel()}
            {displayName ? ` · ${displayName}` : ' · Live dispatch'}
          </Text>
        </View>
        <Text style={styles.wordmark}>
          ADAPTIVITY <Text style={styles.wordmarkAccent}>TECH</Text>
        </Text>
      </View>

      <RequiredDocumentGates refreshKey={documentsVersion} onChanged={bumpDocuments} />
      <TapToPayLaunch />

      <View style={styles.screenContainer}>
        {activeTab === 'jobs' && <JobsScreen />}
        {activeTab === 'settings' && (
          <SettingsScreen
            onLogout={() => void onSignOut()}
            refreshKey={documentsVersion}
            onDocumentsChanged={bumpDocuments}
          />
        )}
      </View>

      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8), paddingLeft: insets.left, paddingRight: insets.right }]}>
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          const tint = active ? colors.brand.soft : colors.text.secondary;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: active }}
            >
              <tab.Icon size={22} color={tint} />
              <Text style={[styles.tabLabel, { color: tint }]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg.primary },
  centered: { justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: colors.bg.primary,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerLogo: {
    width: 34,
    height: 34,
    borderRadius: 10,
    resizeMode: 'cover',
    shadowColor: colors.brand.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  headerText: { flex: 1, minWidth: 0 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.text.primary },
  headerSubtitle: { fontSize: 12, color: colors.text.secondary, marginTop: 1 },
  wordmark: { fontSize: 11, fontWeight: '900', fontStyle: 'italic', color: colors.text.primary, letterSpacing: 0.3 },
  wordmarkAccent: { color: colors.brand.primary },
  screenContainer: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.bg.tabBar,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
    paddingHorizontal: 6,
  },
  tabItem: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabLabel: { fontSize: 11, fontWeight: '600' },
});
