import React, { useState, useEffect, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions, 
  Animated,
  Platform,
  Alert
} from 'react-native';
import { 
  Avatar, 
  Text, 
  Button, 
  Card, 
  ProgressBar, 
  Chip, 
  Switch, 
  Portal, 
  Modal, 
  TextInput,
  Provider as PaperProvider
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../utils/AuthContext';
import { useAppTheme } from '../contexts/ThemeContext';
import { loadVolunteerSessions, clearAllVolunteerSessions, VolunteerSession } from '../utils/volunteerService';

// Use the Firebase interface
// type VolunteerSession is imported from volunteerService

interface ProfileSettings {
  showEmail: boolean;
  showSchool: boolean;
  showLocation: boolean;
  showStats: boolean;
  notifications: boolean;
  darkMode: boolean;
}

interface SkillProgress {
  id: string;
  name: string;
  category: string;
  level: number;
  maxLevel: number;
  icon: string;
  color: string;
}

// Constants
const AWARDS = [
  { name: 'Bronze Presidential', hours: 100, color: '#CD7F32', icon: 'trophy-outline' },
  { name: 'Silver Presidential', hours: 175, color: '#C0C0C0', icon: 'trophy' },
  { name: 'Gold Presidential', hours: 250, color: '#FFD700', icon: 'trophy-award' },
];

const VOLUNTEER_SKILLS: SkillProgress[] = [
  { id: 'leadership', name: 'Leadership', category: 'Soft Skills', level: 3, maxLevel: 5, icon: 'account-star', color: '#2563EB' },
  { id: 'communication', name: 'Communication', category: 'Soft Skills', level: 4, maxLevel: 5, icon: 'forum', color: '#059669' },
  { id: 'teamwork', name: 'Teamwork', category: 'Soft Skills', level: 5, maxLevel: 5, icon: 'account-group', color: '#7C3AED' },
  { id: 'problem-solving', name: 'Problem Solving', category: 'Soft Skills', level: 2, maxLevel: 5, icon: 'lightbulb', color: '#EA580C' },
  { id: 'teaching', name: 'Teaching', category: 'Professional', level: 3, maxLevel: 5, icon: 'school', color: '#DC2626' },
  { id: 'event-planning', name: 'Event Planning', category: 'Professional', level: 1, maxLevel: 5, icon: 'calendar-star', color: '#0891B2' },
];

const ACHIEVEMENT_BADGES = [
  { id: 'first-volunteer', name: 'First Steps', description: 'Completed first volunteer session', icon: 'star', color: '#FFD700', unlocked: true },
  { id: 'consistent', name: 'Consistency Champion', description: 'Volunteered 4 weeks in a row', icon: 'calendar-check', color: '#059669', unlocked: true },
  { id: 'educator', name: 'Educator', description: 'Completed 10+ education volunteer sessions', icon: 'school', color: '#2563EB', unlocked: false },
  { id: 'community-hero', name: 'Community Hero', description: 'Volunteered at 5+ different organizations', icon: 'heart', color: '#DC2626', unlocked: true },
  { id: 'time-keeper', name: 'Time Keeper', description: 'Logged 50+ volunteer hours', icon: 'clock', color: '#7C3AED', unlocked: false },
  { id: 'environmental', name: 'Earth Guardian', description: 'Completed 5+ environmental projects', icon: 'earth', color: '#059669', unlocked: false },
];

const MeScreen: React.FC = () => {
  const { theme, isDark } = useAppTheme();
  const { user, signOut } = useAuth();
  
  // State
  const [sessions, setSessions] = useState<VolunteerSession[]>([]);
  const [profileSettings, setProfileSettings] = useState<ProfileSettings>({
    showEmail: true,
    showSchool: true,
    showLocation: true,
    showStats: true,
    notifications: true,
    darkMode: false,
  });
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [editProfileModalVisible, setEditProfileModalVisible] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'achievements' | 'skills' | 'analytics'>('overview');
  const [isClearingData, setIsClearingData] = useState(false);
  
  // Form states for editing
  const [editFirstName, setEditFirstName] = useState(user?.firstName || '');
  const [editLastName, setEditLastName] = useState(user?.lastName || '');
  const [editSchool, setEditSchool] = useState(user?.school || '');
  const [editLocation, setEditLocation] = useState(user?.location || '');
  
  // Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // Load data on mount
  useEffect(() => {
    loadSessions();
    loadProfileSettings();
    
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  // Reload sessions when screen comes into focus to stay in sync
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        loadSessions();
      }
    }, [user])
  );

  // Load sessions from Firebase
  const loadSessions = async () => {
    try {
      const firebaseSessions = await loadVolunteerSessions();
      setSessions(firebaseSessions);
    } catch (error) {
      console.error('Error loading sessions from Firebase:', error);
      // Firebase only - no local storage fallback for user isolation
      setSessions([]);
    }
  };

  // Clear all volunteer sessions
  const handleClearAllSessions = () => {
    if (isClearingData) return; // Prevent multiple clicks
    
    Alert.alert(
      'Clear All Sessions',
      `Are you sure you want to delete ALL ${totalSessions} volunteer sessions? This will reset your total hours to 0 and cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsClearingData(true);
              console.log('Starting clear all sessions operation');
              
              // Clear from Firebase
              await clearAllVolunteerSessions();
              console.log('Firebase clear completed');
              
              // Update local state immediately
              setSessions([]);
              console.log('Local state updated');
              
              // Reload fresh data from Firebase to ensure consistency
              await loadSessions();
              console.log('Data reloaded from Firebase');
              
              Alert.alert('Success', 'All volunteer sessions have been cleared successfully.');
            } catch (error) {
              console.error('Error clearing sessions:', error);
              Alert.alert(
                'Error', 
                'Failed to clear sessions. Please check your connection and try again.',
                [{ text: 'OK' }]
              );
            } finally {
              setIsClearingData(false);
            }
          },
        },
      ]
    );
  };

  // Load profile settings
  const loadProfileSettings = async () => {
    try {
      const storedSettings = await AsyncStorage.getItem('profileSettings');
      if (storedSettings) {
        setProfileSettings(JSON.parse(storedSettings));
      }
    } catch (error) {
      console.error('Error loading profile settings:', error);
    }
  };

  // Save profile settings
  const saveProfileSettings = async (newSettings: ProfileSettings) => {
    try {
      await AsyncStorage.setItem('profileSettings', JSON.stringify(newSettings));
      setProfileSettings(newSettings);
    } catch (error) {
      console.error('Error saving profile settings:', error);
    }
  };

  // Calculate statistics
  const totalHours = sessions.reduce((sum, session) => sum + session.hours, 0);
  const totalSessions = sessions.length;
  const organizationsCount = new Set(sessions.map(s => s.organizationName)).size;
  const thisMonthHours = sessions
    .filter(s => new Date(s.date).getMonth() === new Date().getMonth())
    .reduce((sum, session) => sum + session.hours, 0);

  // Get achievements based on actual data
  const getUnlockedAchievements = () => {
    const achievements = [...ACHIEVEMENT_BADGES];
    
    // Update achievement status based on actual data
    achievements.forEach(achievement => {
      switch (achievement.id) {
        case 'first-volunteer':
          achievement.unlocked = totalSessions > 0;
          break;
        case 'educator':
          const educationSessions = sessions.filter(s => s.category === 'education').length;
          achievement.unlocked = educationSessions >= 10;
          break;
        case 'time-keeper':
          achievement.unlocked = totalHours >= 50;
          break;
        case 'community-hero':
          achievement.unlocked = organizationsCount >= 5;
          break;
        case 'environmental':
          const envSessions = sessions.filter(s => s.category === 'environmental').length;
          achievement.unlocked = envSessions >= 5;
          break;
      }
    });
    
    return achievements;
  };

  // Get category distribution for analytics
  const getCategoryDistribution = () => {
    const categories: { [key: string]: number } = {};
    sessions.forEach(session => {
      categories[session.category] = (categories[session.category] || 0) + session.hours;
    });
    return Object.entries(categories).map(([category, hours]) => ({ category, hours }));
  };

  // Get monthly hours for the past 6 months
  const getMonthlyHours = () => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthSessions = sessions.filter(s => {
        const sessionDate = new Date(s.date);
        return sessionDate.getMonth() === date.getMonth() && 
               sessionDate.getFullYear() === date.getFullYear();
      });
      
      months.push({
        month: date.toLocaleDateString('en', { month: 'short' }),
        hours: monthSessions.reduce((sum, s) => sum + s.hours, 0),
      });
    }
    
    return months;
  };

  const renderOverviewTab = () => (
    <View>
      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <Card style={[styles.statCard, styles.primaryStatCard]}>
          <Card.Content style={styles.statCardContent}>
            <MaterialCommunityIcons name="clock-outline" size={32} color={theme?.primary || '#1976D2'} />
            <Text style={styles.statValue}>{totalHours}</Text>
            <Text style={styles.statLabel}>Total Hours</Text>
          </Card.Content>
        </Card>
        
        <Card style={[styles.statCard, styles.secondaryStatCard]}>
          <Card.Content style={styles.statCardContent}>
            <MaterialCommunityIcons name="calendar-check" size={32} color={theme?.success || '#059669'} />
            <Text style={styles.statValue}>{totalSessions}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </Card.Content>
        </Card>
      </View>

      <View style={styles.statsContainer}>
        <Card style={[styles.statCard, styles.accentStatCard]}>
          <Card.Content style={styles.statCardContent}>
            <MaterialCommunityIcons name="domain" size={32} color={theme?.accent || '#7C3AED'} />
            <Text style={styles.statValue}>{organizationsCount}</Text>
            <Text style={styles.statLabel}>Organizations</Text>
          </Card.Content>
        </Card>
        
        <Card style={[styles.statCard, styles.warningStatCard]}>
          <Card.Content style={styles.statCardContent}>
            <MaterialCommunityIcons name="trending-up" size={32} color={theme?.warning || '#D97706'} />
            <Text style={styles.statValue}>{thisMonthHours}</Text>
            <Text style={styles.statLabel}>This Month</Text>
          </Card.Content>
        </Card>
      </View>

      {/* Awards Progress */}
      <Card style={styles.card}>
        <Card.Title
          title="Award Progress"
          left={() => <MaterialCommunityIcons name="trophy" size={24} color={theme?.primary || '#1976D2'} />}
        />
        <Card.Content>
          {AWARDS.map(award => {
            const progress = Math.min(totalHours / award.hours, 1);
            const isCompleted = totalHours >= award.hours;
            
            return (
              <View key={award.name} style={styles.awardRow}>
                <View style={styles.awardHeader}>
                  <View style={styles.awardTitleRow}>
                    <MaterialCommunityIcons 
                      name={award.icon as any} 
                      size={20} 
                      color={isCompleted ? award.color : '#9CA3AF'} 
                    />
                    <Text style={[styles.awardName, { color: isCompleted ? award.color : (theme?.textSecondary || '#6B7280') }]}>
                      {award.name}
                    </Text>
                  </View>
                  <Text style={styles.awardProgress}>
                    {Math.min(totalHours, award.hours)}/{award.hours} hrs
                  </Text>
                </View>
                <ProgressBar 
                  progress={progress} 
                  color={isCompleted ? award.color : '#E5E7EB'} 
                  style={styles.progressBar} 
                />
              </View>
            );
          })}
        </Card.Content>
      </Card>
    </View>
  );

  const renderAchievementsTab = () => (
    <View style={styles.achievementsContainer}>
      {getUnlockedAchievements().map(achievement => (
        <Card 
          key={achievement.id} 
          style={[
            styles.achievementCard, 
            achievement.unlocked ? styles.unlockedAchievement : styles.lockedAchievement
          ]}
        >
          <Card.Content style={styles.achievementContent}>
            <View style={[
              styles.achievementIcon,
              { backgroundColor: achievement.unlocked ? achievement.color + '20' : '#F3F4F6' }
            ]}>
              <MaterialCommunityIcons 
                name={achievement.icon as any} 
                size={32} 
                color={achievement.unlocked ? achievement.color : '#9CA3AF'}
              />
            </View>
            <View style={styles.achievementDetails}>
              <Text style={[
                styles.achievementName,
                { color: achievement.unlocked ? '#1F2937' : '#9CA3AF' }
              ]}>
                {achievement.name}
              </Text>
              <Text style={[
                styles.achievementDescription,
                { color: achievement.unlocked ? '#6B7280' : '#D1D5DB' }
              ]}>
                {achievement.description}
              </Text>
            </View>
            {achievement.unlocked && (
              <MaterialCommunityIcons name="check-circle" size={24} color={achievement.color} />
            )}
          </Card.Content>
        </Card>
      ))}
    </View>
  );

  const renderSkillsTab = () => (
    <View>
      {['Soft Skills', 'Professional'].map(category => (
        <Card key={category} style={styles.card}>
          <Card.Title title={category} />
          <Card.Content>
            {VOLUNTEER_SKILLS.filter(skill => skill.category === category).map(skill => (
              <View key={skill.id} style={styles.skillRow}>
                <View style={styles.skillHeader}>
                  <View style={styles.skillTitleRow}>
                    <MaterialCommunityIcons name={skill.icon as any} size={20} color={skill.color} />
                    <Text style={styles.skillName}>{skill.name}</Text>
                  </View>
                  <Text style={styles.skillLevel}>{skill.level}/{skill.maxLevel}</Text>
                </View>
                <ProgressBar 
                  progress={skill.level / skill.maxLevel} 
                  color={skill.color} 
                  style={styles.skillProgressBar}
                />
              </View>
            ))}
          </Card.Content>
        </Card>
      ))}
    </View>
  );

  const renderAnalyticsTab = () => {
    const monthlyData = getMonthlyHours();
    const categoryData = getCategoryDistribution();
    const maxMonthlyHours = Math.max(...monthlyData.map(m => m.hours), 1);

    return (
      <View>
        {/* Monthly Hours Chart */}
        <Card style={styles.card}>
          <Card.Title title="Monthly Hours (Past 6 Months)" />
          <Card.Content>
            <View style={styles.chartContainer}>
              {monthlyData.map((month, index) => (
                <View key={index} style={styles.chartColumn}>
                  <View 
                    style={[
                      styles.chartBar,
                      { 
                        height: Math.max((month.hours / maxMonthlyHours) * 100, 4),
                        backgroundColor: month.hours > 0 ? '#2563EB' : '#E5E7EB'
                      }
                    ]}
                  />
                  <Text style={styles.chartLabel}>{month.month}</Text>
                  <Text style={styles.chartValue}>{month.hours}h</Text>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Category Distribution */}
        <Card style={styles.card}>
          <Card.Title title="Hours by Category" />
          <Card.Content>
            {categoryData.map(({ category, hours }) => {
              const percentage = totalHours > 0 ? (hours / totalHours) * 100 : 0;
              return (
                <View key={category} style={styles.categoryRow}>
                  <Text style={styles.categoryName}>{category}</Text>
                  <View style={styles.categoryProgress}>
                    <ProgressBar 
                      progress={percentage / 100} 
                      color="#2563EB" 
                      style={styles.categoryProgressBar}
                    />
                    <Text style={styles.categoryHours}>{hours}h ({percentage.toFixed(0)}%)</Text>
                  </View>
                </View>
              );
            })}
          </Card.Content>
        </Card>
      </View>
    );
  };

  const styles = createStyles(theme || {}, isDark);

  if (!theme) {
    return null; // or a loading spinner
  }

  return (
    <PaperProvider>
      <SafeAreaView style={styles.container}>
        <Animated.ScrollView 
          style={[styles.scrollView, { opacity: fadeAnim }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Header */}
          <Animated.View style={[styles.profileHeader, { transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.profileInfo}>
              <Avatar.Icon 
                size={80} 
                icon="account" 
                style={styles.avatar}
                color="#2563EB"
              />
              <View style={styles.profileDetails}>
                <Text style={styles.profileName}>
                  {user?.firstName ? `${user.firstName} ${user.lastName}` : 'Your Profile'}
                </Text>
                <Text style={styles.profileType}>
                  {user?.userType === 'organization' ? 'Organization' : 'Student Volunteer'}
                </Text>
                {profileSettings.showEmail && user?.email && (
                  <Text style={styles.profileEmail}>{user.email}</Text>
                )}
              </View>
            </View>
            
            <View style={styles.profileActions}>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => setEditProfileModalVisible(true)}
              >
                <MaterialCommunityIcons name="pencil" size={16} color="#2563EB" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.settingsButton}
                onPress={() => setSettingsModalVisible(true)}
              >
                <MaterialCommunityIcons name="cog" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Tab Navigation */}
          <View style={styles.tabContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[
                { key: 'overview', label: 'Overview', icon: 'view-dashboard' },
                { key: 'achievements', label: 'Achievements', icon: 'trophy' },
                { key: 'skills', label: 'Skills', icon: 'lightbulb' },
                { key: 'analytics', label: 'Analytics', icon: 'chart-line' },
              ].map(tab => (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.tab, selectedTab === tab.key && styles.activeTab]}
                  onPress={() => setSelectedTab(tab.key as any)}
                >
                  <MaterialCommunityIcons 
                    name={tab.icon as any} 
                    size={18} 
                    color={selectedTab === tab.key ? '#2563EB' : '#6B7280'} 
                  />
                  <Text style={[
                    styles.tabText,
                    selectedTab === tab.key && styles.activeTabText
                  ]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Tab Content */}
          <View style={styles.tabContent}>
            {selectedTab === 'overview' && renderOverviewTab()}
            {selectedTab === 'achievements' && renderAchievementsTab()}
            {selectedTab === 'skills' && renderSkillsTab()}
            {selectedTab === 'analytics' && renderAnalyticsTab()}
          </View>

          {/* Sign Out Button */}
          <Card style={[styles.card, styles.signOutCard]}>
            <Card.Content>
              <Button
                mode="contained"
                icon="logout"
                onPress={signOut}
                style={styles.signOutButton}
                contentStyle={{ paddingVertical: 8 }}
                labelStyle={{ fontSize: 16, fontWeight: '600', color: '#FFFFFF' }}
              >
                Sign Out
              </Button>
            </Card.Content>
          </Card>
        </Animated.ScrollView>

        {/* Settings Modal */}
        <Portal>
          <Modal
            visible={settingsModalVisible}
            onDismiss={() => setSettingsModalVisible(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <ScrollView>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Privacy Settings</Text>
                <TouchableOpacity onPress={() => setSettingsModalVisible(false)}>
                  <MaterialCommunityIcons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.settingsContainer}>
                <Text style={styles.settingsSection}>Profile Visibility</Text>
                
                {[
                  { key: 'showEmail', label: 'Show Email Address', icon: 'email' },
                  { key: 'showSchool', label: 'Show School/Organization', icon: 'school' },
                  { key: 'showLocation', label: 'Show Location', icon: 'map-marker' },
                  { key: 'showStats', label: 'Show Volunteer Statistics', icon: 'chart-bar' },
                ].map(setting => (
                  <View key={setting.key} style={styles.settingRow}>
                    <View style={styles.settingLeft}>
                      <MaterialCommunityIcons name={setting.icon as any} size={20} color="#6B7280" />
                      <Text style={styles.settingLabel}>{setting.label}</Text>
                    </View>
                    <Switch
                      value={profileSettings[setting.key as keyof ProfileSettings] as boolean}
                      onValueChange={(value) => 
                        saveProfileSettings({ ...profileSettings, [setting.key]: value })
                      }
                    />
                  </View>
                ))}

                <Text style={styles.settingsSection}>Preferences</Text>
                
                <View style={styles.settingRow}>
                  <View style={styles.settingLeft}>
                    <MaterialCommunityIcons name="bell" size={20} color="#6B7280" />
                    <Text style={styles.settingLabel}>Push Notifications</Text>
                  </View>
                  <Switch
                    value={profileSettings.notifications}
                    onValueChange={(value) => 
                      saveProfileSettings({ ...profileSettings, notifications: value })
                    }
                  />
                </View>

                <Text style={styles.settingsSection}>Data Management</Text>
                
                <TouchableOpacity 
                  style={[
                    styles.clearAllButton,
                    isClearingData && styles.clearAllButtonDisabled
                  ]}
                  onPress={handleClearAllSessions}
                  disabled={isClearingData}
                >
                  <View style={styles.clearAllButtonRow}>
                    <MaterialCommunityIcons 
                      name={isClearingData ? "loading" : "delete-sweep"} 
                      size={20} 
                      color={isClearingData ? "#9CA3AF" : "#DC2626"} 
                    />
                    <Text style={[
                      styles.clearAllButtonText,
                      isClearingData && styles.clearAllButtonTextDisabled
                    ]}>
                      {isClearingData ? 'Clearing Sessions...' : 'Clear All Volunteer Sessions'}
                    </Text>
                  </View>
                  <Text style={[
                    styles.clearAllButtonSubtext,
                    isClearingData && styles.clearAllButtonTextDisabled
                  ]}>
                    {isClearingData ? 'Please wait...' : `Delete all ${totalSessions} sessions (${totalHours} hours)`}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Modal>

          {/* Edit Profile Modal */}
          <Modal
            visible={editProfileModalVisible}
            onDismiss={() => setEditProfileModalVisible(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <ScrollView>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={() => setEditProfileModalVisible(false)}>
                  <MaterialCommunityIcons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.editFormContainer}>
                <TextInput
                  mode="outlined"
                  label="First Name"
                  value={editFirstName}
                  onChangeText={setEditFirstName}
                  style={styles.editInput}
                />
                
                <TextInput
                  mode="outlined"
                  label="Last Name"
                  value={editLastName}
                  onChangeText={setEditLastName}
                  style={styles.editInput}
                />
                
                <TextInput
                  mode="outlined"
                  label="School/Organization"
                  value={editSchool}
                  onChangeText={setEditSchool}
                  style={styles.editInput}
                />
                
                <TextInput
                  mode="outlined"
                  label="Location"
                  value={editLocation}
                  onChangeText={setEditLocation}
                  style={styles.editInput}
                />

                <Button
                  mode="contained"
                  onPress={() => {
                    // Here you would typically save to your user management system
                    Alert.alert('Profile Updated', 'Your profile changes have been saved.');
                    setEditProfileModalVisible(false);
                  }}
                  style={styles.saveButton}
                  contentStyle={{ paddingVertical: 8 }}
                >
                  Save Changes
                </Button>
              </View>
            </ScrollView>
          </Modal>
        </Portal>
      </SafeAreaView>
    </PaperProvider>
  );
};

const createStyles = (theme: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme?.background || '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    backgroundColor: theme?.card || '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: theme?.border || '#E5E7EB',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    backgroundColor: theme?.categoryBackground || '#F3F4F6',
    marginRight: 16,
  },
  profileDetails: {
    flex: 1,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: theme?.text || '#1F2937',
    marginBottom: 4,
  },
  profileType: {
    fontSize: 16,
    color: theme?.textSecondary || '#6B7280',
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 14,
    color: theme?.primary || '#1976D2',
  },
  profileActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme.surface,
    borderRadius: 8,
  },
  editButtonText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
    color: theme?.primary || '#1976D2',
  },
  settingsButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: theme.surface,
  },
  tabContainer: {
    backgroundColor: theme?.card || '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: theme?.border || '#E5E7EB',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: theme?.categoryBackground || '#F3F4F6',
  },
  tabText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '500',
    color: theme?.textSecondary || '#6B7280',
  },
  activeTabText: {
    color: theme?.primary || '#1976D2',
    fontWeight: '600',
  },
  tabContent: {
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    elevation: 2,
  },
  primaryStatCard: {
    backgroundColor: theme?.categoryBackground || '#F3F4F6',
  },
  secondaryStatCard: {
    backgroundColor: theme?.categoryBackground || '#F3F4F6',
  },
  accentStatCard: {
    backgroundColor: theme?.categoryBackground || '#F3F4F6',
  },
  warningStatCard: {
    backgroundColor: theme?.categoryBackground || '#F3F4F6',
  },
  statCardContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: theme?.text || '#1F2937',
    marginVertical: 4,
  },
  statLabel: {
    fontSize: 14,
    color: theme?.textSecondary || '#6B7280',
    fontWeight: '500',
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: theme?.card || '#FFFFFF',
  },
  awardRow: {
    marginBottom: 16,
  },
  awardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  awardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  awardName: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  awardProgress: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
  },
  achievementsContainer: {
    gap: 12,
  },
  achievementCard: {
    borderRadius: 12,
    elevation: 2,
  },
  unlockedAchievement: {
    backgroundColor: '#FFFFFF',
  },
  lockedAchievement: {
    backgroundColor: '#F9FAFB',
  },
  achievementContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  achievementIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  achievementDetails: {
    flex: 1,
  },
  achievementName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  skillRow: {
    marginBottom: 16,
  },
  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  skillTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skillName: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  skillLevel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  skillProgressBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
    marginTop: 16,
  },
  chartColumn: {
    alignItems: 'center',
    flex: 1,
  },
  chartBar: {
    width: 20,
    borderRadius: 10,
    marginBottom: 8,
  },
  chartLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  chartValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  categoryRow: {
    marginBottom: 16,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  categoryProgress: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryProgressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
    marginRight: 12,
  },
  categoryHours: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    minWidth: 60,
  },
  signOutCard: {
    marginTop: 16,
    marginBottom: 32,
  },
  signOutButton: {
    backgroundColor: '#DC2626',
    borderRadius: 8,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 50,
    borderRadius: 16,
    maxHeight: Dimensions.get('window').height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  settingsContainer: {
    padding: 20,
  },
  settingsSection: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingLabel: {
    marginLeft: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  editFormContainer: {
    padding: 20,
  },
  editInput: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  saveButton: {
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#2563EB',
  },
  clearAllButton: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: 16,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginTop: 16,
  },
  clearAllButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearAllButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
    marginLeft: 8,
  },
  clearAllButtonSubtext: {
    fontSize: 14,
    color: '#991B1B',
    marginTop: 4,
  },
  clearAllButtonDisabled: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
    opacity: 0.7,
  },
  clearAllButtonTextDisabled: {
    color: '#9CA3AF',
  },
});

export default MeScreen;