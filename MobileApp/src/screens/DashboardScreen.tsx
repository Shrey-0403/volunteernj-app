import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, RefreshControl, Dimensions } from 'react-native';
import { Button, IconButton } from 'react-native-paper';
import { useAuth } from '../utils/AuthContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { loadVolunteerSessions, VolunteerSession } from '../utils/volunteerService';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../contexts/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';

const AWARDS = [
  { name: 'Bronze Presidential', hours: 100, color: '#CD7F32', icon: 'trophy-outline', gradient: ['#CD7F32', '#B8860B'] },
  { name: 'Silver Presidential', hours: 175, color: '#C0C0C0', icon: 'trophy', gradient: ['#C0C0C0', '#A0A0A0'] },
  { name: 'Gold Presidential', hours: 250, color: '#FFD700', icon: 'trophy-award', gradient: ['#FFD700', '#FFA500'] },
];

const MOTIVATIONAL_QUOTES = [
  { text: "The best way to find yourself is to lose yourself in the service of others.", author: "Mahatma Gandhi" },
  { text: "Volunteers do not necessarily have the time; they just have the heart.", author: "Elizabeth Andrew" },
  { text: "The meaning of life is to find your gift. The purpose of life is to give it away.", author: "Pablo Picasso" },
  { text: "We make a living by what we get, but we make a life by what we give.", author: "Winston Churchill" },
  { text: "No one has ever become poor by giving.", author: "Anne Frank" },
];

const DashboardScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const { theme, isDark } = useAppTheme();
  const userName = user?.firstName?.trim() ? user.firstName : 'Friend';
  const navigation = useNavigation();
  
  // State
  const [sessions, setSessions] = useState<VolunteerSession[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentQuote] = useState(() => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);

  // Load volunteer sessions
  const loadSessions = async () => {
    try {
      setIsLoading(true);
      const userSessions = await loadVolunteerSessions();
      setSessions(userSessions);
    } catch (error) {
      console.error('Error loading dashboard sessions:', error);
      setSessions([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load data on mount and focus
  useEffect(() => {
    loadSessions();
  }, []);

  // Reload when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        loadSessions();
      }
    }, [user])
  );

  // Pull to refresh
  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadSessions().finally(() => setRefreshing(false));
  }, []);

  // Calculate statistics
  const totalHours = sessions.reduce((sum, session) => sum + session.hours, 0);
  const totalSessions = sessions.length;
  const organizationsCount = new Set(sessions.map(s => s.organizationName)).size;
  
  // Get this month's hours
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const thisMonthHours = sessions
    .filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate.getMonth() === currentMonth && sessionDate.getFullYear() === currentYear;
    })
    .reduce((sum, session) => sum + session.hours, 0);

  const styles = createStyles(theme || {}, isDark);

  if (!theme) {
    return null;
  }

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header with Greeting */}
      <LinearGradient
        colors={isDark 
          ? ['#1A1A2E', '#16213E', '#0F3460', '#533A71'] 
          : ['#667EEA', '#764BA2', '#F093FB']
        }
        style={[styles.header, Platform.OS === 'ios' ? { paddingTop: 60 } : { paddingTop: 40 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <View style={styles.greetingSection}>
            <Text style={styles.welcomeText}>Hello, {userName}!</Text>
            <Text style={styles.subtitleText}>
              {totalHours > 0 
                ? `You've made an impact with ${totalHours} volunteer hours!`
                : 'Ready to start making a difference?'
              }
            </Text>
            {totalHours > 0 && (
              <View style={styles.quickStatsContainer}>
                <View style={styles.nextMilestone}>
                  <MaterialCommunityIcons name="target" size={16} color="rgba(255, 255, 255, 0.9)" />
                  <Text style={styles.milestoneText}>
                    {(() => {
                      const nextAward = AWARDS.find(award => totalHours < award.hours);
                      if (nextAward) {
                        const remaining = nextAward.hours - totalHours;
                        return `${remaining} hours to ${nextAward.name}`;
                      }
                      return 'All awards achieved! 🏆';
                    })()}
                  </Text>
                </View>
              </View>
            )}
          </View>
          <View style={styles.headerActions}>
            <View style={styles.themeToggleContainer}>
              <ThemeToggle size={26} />
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Statistics Cards */}
      <View style={styles.statsSection}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <LinearGradient colors={isDark ? ['#2EA043', '#238636'] : ['#3B82F6', '#2563EB']} style={styles.statGradient}>
              <MaterialCommunityIcons name="clock-outline" size={28} color="#FFFFFF" />
              <Text style={styles.statValue}>{totalHours}</Text>
              <Text style={styles.statLabel}>Total Hours</Text>
            </LinearGradient>
          </View>
          
          <View style={styles.statCard}>
            <LinearGradient colors={isDark ? ['#A855F7', '#7C3AED'] : ['#10B981', '#059669']} style={styles.statGradient}>
              <MaterialCommunityIcons name="calendar-check" size={28} color="#FFFFFF" />
              <Text style={styles.statValue}>{totalSessions}</Text>
              <Text style={styles.statLabel}>Sessions</Text>
            </LinearGradient>
          </View>
        </View>
        
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <LinearGradient colors={isDark ? ['#3B82F6', '#2563EB'] : ['#8B5CF6', '#7C3AED']} style={styles.statGradient}>
              <MaterialCommunityIcons name="domain" size={28} color="#FFFFFF" />
              <Text style={styles.statValue}>{organizationsCount}</Text>
              <Text style={styles.statLabel}>Organizations</Text>
            </LinearGradient>
          </View>
          
          <View style={styles.statCard}>
            <LinearGradient colors={isDark ? ['#FB8500', '#E07A00'] : ['#F59E0B', '#EA580C']} style={styles.statGradient}>
              <MaterialCommunityIcons name="trending-up" size={28} color="#FFFFFF" />
              <Text style={styles.statValue}>{thisMonthHours}</Text>
              <Text style={styles.statLabel}>This Month</Text>
            </LinearGradient>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.buttonRow}>
          <Button
            mode="contained"
            icon="plus-circle"
            style={styles.actionButton}
            labelStyle={styles.buttonLabel}
            contentStyle={styles.buttonContent}
            buttonColor={theme.primary}
            onPress={() => navigation.navigate('Hours')}
          >
            Log Hours
          </Button>
          <Button
            mode="contained"
            icon="magnify"
            style={styles.actionButton}
            labelStyle={styles.buttonLabel}
            contentStyle={styles.buttonContent}
            buttonColor={theme.success}
            onPress={() => navigation.navigate('Search')}
          >
            Find Opportunities
          </Button>
        </View>
      </View>

      {/* Statewide Opportunities Highlight */}
      <View style={[styles.card, styles.statewideCard]}>
        <LinearGradient
          colors={isDark ? ['#1A2B47', '#2563EB'] : ['#EBF4FF', '#3B82F6']}
          style={styles.statewideGradient}
        >
          <View style={styles.statewideHeader}>
            <MaterialCommunityIcons name="map-marker-multiple" size={28} color="#FFFFFF" />
            <View style={styles.statewideTextContainer}>
              <Text style={styles.statewideTitle}>Statewide Opportunities</Text>
              <Text style={styles.statewideSubtitle}>Volunteer anywhere in New Jersey</Text>
            </View>
          </View>
          <View style={styles.statewideActions}>
            <Button
              mode="contained"
              icon="arrow-right"
              style={styles.statewideButton}
              labelStyle={styles.statewideButtonLabel}
              contentStyle={styles.statewideButtonContent}
              buttonColor="rgba(255, 255, 255, 0.2)"
              textColor="#FFFFFF"
              onPress={() => navigation.navigate('Statewide')}
            >
              Explore Statewide
            </Button>
          </View>
        </LinearGradient>
      </View>

      {/* Awards Progress */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="trophy-award" size={26} color={theme.warning} />
          <Text style={styles.cardTitle}>Awards Progress</Text>
        </View>
        <View style={styles.cardContent}>
          {AWARDS.map((award, index) => {
            const progress = Math.min(totalHours / award.hours, 1);
            const isCompleted = totalHours >= award.hours;
            
            return (
              <View key={award.name} style={styles.awardItem}>
                <View style={styles.awardIconContainer}>
                  <LinearGradient
                    colors={isCompleted ? award.gradient : ['#F3F4F6', '#E5E7EB']}
                    style={styles.awardIcon}
                  >
                    <MaterialCommunityIcons 
                      name={award.icon as any} 
                      size={20} 
                      color={isCompleted ? '#FFFFFF' : '#9CA3AF'} 
                    />
                  </LinearGradient>
                </View>
                <View style={styles.awardDetails}>
                  <Text style={styles.awardName}>{award.name}</Text>
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill,
                          { 
                            width: `${progress * 100}%`,
                            backgroundColor: isCompleted ? award.color : '#3B82F6'
                          }
                        ]} 
                      />
                    </View>
                    <Text style={styles.progressLabel}>
                      {Math.min(totalHours, award.hours)}/{award.hours} hours
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="clock-outline" size={26} color={theme.accent} />
          <Text style={styles.cardTitle}>Recent Activity</Text>
        </View>
        <View style={styles.cardContent}>
          {sessions.length > 0 ? (
            sessions.slice(0, 3).map((session, index) => {
              const sessionDate = new Date(session.date);
              return (
                <View key={session.id || index} style={styles.activityItem}>
                  <View style={styles.activityDot} />
                  <View style={styles.activityContent}>
                    <Text style={styles.activityOrg} numberOfLines={1}>
                      {session.organizationName}
                    </Text>
                    <Text style={styles.activityDetails}>
                      {session.hours} hour{session.hours !== 1 ? 's' : ''} • {sessionDate.toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No activities yet</Text>
              <Text style={styles.emptySubtext}>Start logging volunteer hours!</Text>
            </View>
          )}
        </View>
      </View>

      {/* Daily Inspiration */}
      <View style={styles.quoteCard}>
        <LinearGradient
          colors={isDark ? ['#1A2E1A', '#2EA043'] : ['#FEF3C7', '#FBBF24']}
          style={styles.quoteGradient}
        >
          <MaterialCommunityIcons name="format-quote-open" size={18} color={isDark ? theme.textInverse : '#92400E'} />
          <Text style={styles.quoteText}>
            {currentQuote.text}
          </Text>
          <Text style={styles.quoteAuthor}>— {currentQuote.author}</Text>
        </LinearGradient>
      </View>
    </ScrollView>
  );
};

const { width } = Dimensions.get('window');

const createStyles = (theme: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  
  // Header Section
  header: {
    width: '100%',
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: 20,
    shadowColor: isDark ? '#000000' : '#1E40AF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: isDark ? 0.4 : 0.25,
    shadowRadius: 20,
    elevation: 15,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
  },
  greetingSection: {
    flex: 1,
    paddingRight: 16,
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    lineHeight: 38,
  },
  subtitleText: {
    fontSize: 16,
    color: '#E0F2FE',
    lineHeight: 24,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  themeToggleContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  quickStatsContainer: {
    marginTop: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  nextMilestone: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginLeft: 8,
    textAlign: 'center',
  },
  signOutButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  // Statistics Section
  statsSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 16,
  },
  statCard: {
    flex: 1,
    height: 130,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  statGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  statValue: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    marginVertical: 8,
    textAlign: 'center',
    textShadowColor: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    textAlign: 'center',
  },
  
  // Quick Actions Section
  quickActionsSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.text,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flex: 1,
    borderRadius: 16,
    elevation: 6,
  },
  buttonContent: {
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  
  // Card Styles
  card: {
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    backgroundColor: theme.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.text,
    marginLeft: 12,
  },
  cardContent: {
    padding: 24,
  },
  
  // Awards Progress
  awardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  awardIconContainer: {
    marginRight: 20,
  },
  awardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  awardDetails: {
    flex: 1,
  },
  awardName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  progressBar: {
    flex: 1,
    height: 12,
    backgroundColor: isDark ? '#2A2A2A' : '#E5E7EB',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? '#404040' : 'transparent',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textSecondary,
    minWidth: 80,
  },
  
  // Recent Activity
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  activityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.accent,
    marginRight: 16,
  },
  activityContent: {
    flex: 1,
  },
  activityOrg: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 4,
  },
  activityDetails: {
    fontSize: 14,
    color: theme.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.textSecondary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: theme.textSecondary,
  },
  
  // Quote Card
  quoteCard: {
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  quoteGradient: {
    padding: 24,
    alignItems: 'center',
  },
  quoteText: {
    fontSize: 16,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 24,
    color: isDark ? theme.text : '#92400E',
    marginVertical: 12,
    fontWeight: '500',
  },
  quoteAuthor: {
    fontSize: 14,
    fontWeight: '700',
    color: isDark ? theme.textSecondary : '#78350F',
  },
  
  // Statewide Opportunities Card
  statewideCard: {
    overflow: 'hidden',
    marginBottom: 16,
  },
  statewideGradient: {
    padding: 24,
    borderRadius: 20,
  },
  statewideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statewideTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  statewideTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statewideSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statewideActions: {
    alignItems: 'flex-end',
  },
  statewideButton: {
    borderRadius: 12,
    elevation: 0,
    shadowOpacity: 0,
  },
  statewideButtonLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  statewideButtonContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
});

export default DashboardScreen;