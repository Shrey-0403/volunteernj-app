import React, { useState, useEffect, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  FlatList, 
  Alert, 
  Platform, 
  Animated,
  RefreshControl,
  Vibration,
  Dimensions 
} from 'react-native';
import { 
  Text, 
  Card, 
  Button, 
  TextInput, 
  Modal, 
  Portal, 
  Provider as PaperProvider,
  ProgressBar,
  Chip,
  FAB,
  Searchbar,
  IconButton
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import rawOpportunities from '../data/opportunities_with_coords.json';
import { 
  saveVolunteerSession, 
  loadVolunteerSessions, 
  deleteVolunteerSession,
  syncLocalSessionsToFirebase,
  VolunteerSession as FirebaseVolunteerSession 
} from '../utils/volunteerService';
import { useAuth } from '../utils/AuthContext';
import { useAppTheme } from '../contexts/ThemeContext';

// Use the Firebase interface
type VolunteerSession = FirebaseVolunteerSession;

interface Award {
  name: string;
  hours: number;
  color: string;
  icon: string;
}

// Constants
const QUICK_HOURS_OPTIONS = [1, 2, 3, 4, 5, 8];
const ACTIVITY_CATEGORIES = [
  { id: 'direct-service', name: 'Direct Service', icon: 'account-heart', color: '#2563EB' },
  { id: 'fundraising', name: 'Fundraising', icon: 'currency-usd', color: '#059669' },
  { id: 'administration', name: 'Administration', icon: 'file-document', color: '#7C3AED' },
  { id: 'education', name: 'Education/Tutoring', icon: 'school', color: '#DC2626' },
  { id: 'community-outreach', name: 'Community Outreach', icon: 'bullhorn', color: '#EA580C' },
  { id: 'event-support', name: 'Event Support', icon: 'calendar-star', color: '#0891B2' },
];

const AWARDS: Award[] = [
  { name: 'Bronze Presidential', hours: 100, color: '#CD7F32', icon: 'trophy-outline' },
  { name: 'Silver Presidential', hours: 175, color: '#C0C0C0', icon: 'trophy' },
  { name: 'Gold Presidential', hours: 250, color: '#FFD700', icon: 'trophy-award' },
];

const HoursScreen: React.FC = () => {
  const { theme, isDark } = useAppTheme();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<VolunteerSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  
  // Form states
  const [selectedOrganization, setSelectedOrganization] = useState<any>(null);
  const [customHours, setCustomHours] = useState('');
  const [selectedHours, setSelectedHours] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('direct-service');
  const [notes, setNotes] = useState('');
  const [organizationSearch, setOrganizationSearch] = useState('');
  
  // Filter states
  const [filterDateRange, setFilterDateRange] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  
  // Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Load sessions on component mount
  useEffect(() => {
    loadSessions();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  // Sync local data when user changes
  useEffect(() => {
    if (user) {
      handleSyncToFirebase();
    }
  }, [user]);

  // Reload sessions when screen comes into focus (e.g., after clearing from Me Screen)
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
      setIsLoading(true);
      const firebaseSessions = await loadVolunteerSessions();
      setSessions(firebaseSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
      Alert.alert(
        'Error Loading Data',
        'Unable to load your volunteer hours. Please check your connection and try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Sync local sessions to Firebase
  const handleSyncToFirebase = async () => {
    if (!user) return;
    
    try {
      setIsSyncing(true);
      await syncLocalSessionsToFirebase();
      await loadSessions(); // Reload to get synced data
    } catch (error) {
      console.error('Error syncing to Firebase:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  // Save sessions to AsyncStorage
  const saveSessions = async (newSessions: VolunteerSession[]) => {
    try {
      await AsyncStorage.setItem('volunteerSessions', JSON.stringify(newSessions));
    } catch (error) {
      console.error('Error saving sessions:', error);
    }
  };

  // Calculate total hours
  const totalHours = sessions.reduce((sum, session) => sum + session.hours, 0);

  // Get filtered sessions
  const getFilteredSessions = () => {
    const now = new Date();
    let filtered = sessions;

    // Date filtering
    if (filterDateRange !== 'all') {
      const cutoffDate = new Date();
      switch (filterDateRange) {
        case 'week':
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          cutoffDate.setMonth(now.getMonth() - 1);
          break;
        case 'year':
          cutoffDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      filtered = filtered.filter(session => new Date(session.date) >= cutoffDate);
    }

    // Category filtering
    if (filterCategory) {
      filtered = filtered.filter(session => session.category === filterCategory);
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  // Get filtered organizations
  const getFilteredOrganizations = () => {
    return rawOpportunities.filter(org =>
      org.title.toLowerCase().includes(organizationSearch.toLowerCase())
    ).slice(0, 10);
  };

  // Handle hour selection
  const handleHourSelection = (hours: number | 'custom') => {
    if (Platform.OS !== 'web') Vibration.vibrate(30);
    
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true })
    ]).start();

    if (hours === 'custom') {
      setSelectedHours(null);
    } else {
      setSelectedHours(hours);
      setCustomHours('');
    }
  };

  // Submit volunteer session
  const submitSession = async () => {
    if (!selectedOrganization) {
      Alert.alert('Error', 'Please select an organization');
      return;
    }

    const finalHours = selectedHours || parseFloat(customHours);
    if (!finalHours || finalHours <= 0) {
      Alert.alert('Error', 'Please enter valid hours');
      return;
    }

    try {
      setIsLoading(true);
      
      const sessionData = {
        organizationName: selectedOrganization.title,
        organizationAddress: selectedOrganization.address,
        hours: finalHours,
        date: selectedDate.toISOString(),
        category: selectedCategory,
        notes: notes.trim(),
        createdAt: new Date().toISOString(),
      };

      // Save to Firebase
      const sessionId = await saveVolunteerSession(sessionData);
      
      // Update local state
      const newSession: VolunteerSession = {
        ...sessionData,
        id: sessionId,
        userId: user?.uid,
      };
      
      setSessions([newSession, ...sessions]);
      
      // Show success message
      Alert.alert(
        'Success!', 
        `${finalHours} hour${finalHours !== 1 ? 's' : ''} logged at ${selectedOrganization.title}`,
        [{ text: 'OK' }]
      );

      // Reset form
      setSelectedOrganization(null);
      setSelectedHours(null);
      setCustomHours('');
      setSelectedDate(new Date());
      setSelectedCategory('direct-service');
      setNotes('');
      setOrganizationSearch('');
      setModalVisible(false);

      if (Platform.OS !== 'web') Vibration.vibrate(50);
      
    } catch (error) {
      console.error('Error saving session:', error);
      Alert.alert(
        'Error',
        'Failed to save volunteer hours. Please check your connection and try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle refresh
  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadSessions().finally(() => setRefreshing(false));
  }, []);

  // Delete session
  const deleteSession = (sessionId: string) => {
    Alert.alert(
      'Delete Session',
      'Are you sure you want to delete this volunteer session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              
              // Delete from Firebase
              await deleteVolunteerSession(sessionId);
              
              // Update local state
              const updatedSessions = sessions.filter(s => s.id !== sessionId);
              setSessions(updatedSessions);
              
              if (Platform.OS !== 'web') Vibration.vibrate(30);
              Alert.alert('Deleted', 'Volunteer session deleted successfully!');
            } catch (error) {
              console.error('Error deleting session:', error);
              Alert.alert(
                'Error',
                'Failed to delete session. Please check your connection and try again.',
                [{ text: 'OK' }]
              );
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const renderSessionItem = ({ item }: { item: VolunteerSession }) => {
    const category = ACTIVITY_CATEGORIES.find(c => c.id === item.category);
    const sessionDate = new Date(item.date);

    return (
      <Card style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <View style={styles.sessionHeaderLeft}>
            <View style={[styles.categoryIcon, { backgroundColor: category?.color + '20' }]}>
              <MaterialCommunityIcons 
                name={category?.icon as any || 'help'} 
                size={20} 
                color={category?.color || '#6B7280'} 
              />
            </View>
            <View style={styles.sessionInfo}>
              <Text style={styles.organizationName} numberOfLines={1}>
                {item.organizationName}
              </Text>
              <Text style={styles.categoryName}>{category?.name}</Text>
            </View>
          </View>
          <View style={styles.sessionHeaderRight}>
            <Text style={styles.hoursText}>{item.hours} hrs</Text>
            <TouchableOpacity 
              onPress={() => deleteSession(item.id)}
              style={styles.deleteButton}
            >
              <MaterialCommunityIcons name="delete" size={18} color="#DC2626" />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.sessionDetails}>
          <View style={styles.sessionDetailRow}>
            <MaterialCommunityIcons name="calendar" size={16} color="#6B7280" />
            <Text style={styles.sessionDetailText}>
              {sessionDate.toLocaleDateString()} at {sessionDate.toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </Text>
          </View>
          
          <View style={styles.sessionDetailRow}>
            <MaterialCommunityIcons name="map-marker" size={16} color="#6B7280" />
            <Text style={styles.sessionDetailText} numberOfLines={1}>
              {item.organizationAddress}
            </Text>
          </View>
          
          {item.notes && (
            <View style={styles.sessionDetailRow}>
              <MaterialCommunityIcons name="note-text" size={16} color="#6B7280" />
              <Text style={styles.sessionDetailText} numberOfLines={2}>
                {item.notes}
              </Text>
            </View>
          )}
        </View>
      </Card>
    );
  };

  const styles = createStyles(theme || {}, isDark);

  if (!theme) {
    return null;
  }

  return (
    <PaperProvider>
      <SafeAreaView style={styles.container}>
        {/* Header with stats */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <View style={styles.headerContent}>
            <View style={styles.totalHoursContainer}>
              <Text style={styles.totalHoursLabel}>Total Hours</Text>
              <Text style={styles.totalHoursValue}>{totalHours}</Text>
            </View>
            
            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>Progress to Next Award</Text>
              {AWARDS.map(award => {
                const progress = Math.min(totalHours / award.hours, 1);
                const isCompleted = totalHours >= award.hours;
                
                return (
                  <View key={award.name} style={styles.awardProgressRow}>
                    <MaterialCommunityIcons 
                      name={award.icon as any} 
                      size={20} 
                      color={isCompleted ? award.color : '#9CA3AF'} 
                    />
                    <Text style={[styles.awardProgressText, { color: isCompleted ? award.color : '#6B7280' }]}>
                      {award.name}
                    </Text>
                    <Text style={styles.awardProgressHours}>
                      {Math.min(totalHours, award.hours)}/{award.hours}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </Animated.View>

        {/* Sessions list */}
        <View style={styles.sessionsContainer}>
          <View style={styles.sessionsHeader}>
            <Text style={styles.sessionsTitle}>Your Sessions</Text>
            <TouchableOpacity 
              onPress={() => setFilterModalVisible(true)}
              style={styles.filterButton}
            >
              <MaterialCommunityIcons name="filter" size={20} color="#2563EB" />
              <Text style={styles.filterButtonText}>Filter</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={getFilteredSessions()}
            renderItem={renderSessionItem}
            keyExtractor={item => item.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            contentContainerStyle={styles.sessionsList}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="clock-outline" size={64} color="#9CA3AF" />
                <Text style={styles.emptyStateTitle}>No Hours Logged Yet</Text>
                <Text style={styles.emptyStateText}>
                  Start logging your volunteer hours to track your progress toward awards!
                </Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        </View>

        {/* Floating Action Button */}
        <FAB
          style={styles.fab}
          icon="plus"
          onPress={() => setModalVisible(true)}
          label="Log Hours"
          labelStyle={styles.fabLabel}
        />

        {/* Log Hours Modal */}
        <Portal>
          <Modal
            visible={modalVisible}
            onDismiss={() => setModalVisible(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Log Volunteer Hours</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <MaterialCommunityIcons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {/* Organization Search */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Organization</Text>
                <Searchbar
                  placeholder="Search organizations..."
                  value={organizationSearch}
                  onChangeText={setOrganizationSearch}
                  style={styles.searchbar}
                  inputStyle={{
                    color: theme?.text || '#1F2937',
                    fontSize: 16,
                  }}
                  placeholderTextColor={theme?.placeholder || '#9CA3AF'}
                />
                
                {organizationSearch.length > 0 && (
                  <Card style={styles.organizationResults}>
                    <ScrollView style={{ maxHeight: 200 }}>
                      {getFilteredOrganizations().map(org => (
                        <TouchableOpacity
                          key={org.title}
                          style={[
                            styles.organizationItem,
                            selectedOrganization?.title === org.title && styles.selectedOrganization
                          ]}
                          onPress={() => {
                            setSelectedOrganization(org);
                            setOrganizationSearch(org.title);
                          }}
                        >
                          <Text style={styles.organizationTitle}>{org.title}</Text>
                          <Text style={styles.organizationAddress} numberOfLines={1}>
                            {org.address}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </Card>
                )}
              </View>

              {/* Hours Selection */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Hours</Text>
                <View style={styles.hoursContainer}>
                  {QUICK_HOURS_OPTIONS.map(hours => (
                    <Animated.View key={hours} style={{ transform: [{ scale: scaleAnim }] }}>
                      <TouchableOpacity
                        style={[
                          styles.hourButton,
                          selectedHours === hours && styles.selectedHourButton
                        ]}
                        onPress={() => handleHourSelection(hours)}
                      >
                        <Text style={[
                          styles.hourButtonText,
                          selectedHours === hours && styles.selectedHourButtonText
                        ]}>
                          {hours}h
                        </Text>
                      </TouchableOpacity>
                    </Animated.View>
                  ))}
                  
                  <TouchableOpacity
                    style={[
                      styles.hourButton,
                      styles.customHourButton,
                      (!selectedHours && customHours) && styles.selectedHourButton
                    ]}
                    onPress={() => handleHourSelection('custom')}
                  >
                    <Text style={[
                      styles.hourButtonText,
                      (!selectedHours && customHours) && styles.selectedHourButtonText
                    ]}>
                      Custom
                    </Text>
                  </TouchableOpacity>
                </View>
                
                {!selectedHours && (
                  <TextInput
                    mode="outlined"
                    label="Custom hours"
                    value={customHours}
                    onChangeText={setCustomHours}
                    keyboardType="numeric"
                    style={styles.customHoursInput}
                    placeholder="Enter hours (e.g., 2.5)"
                  />
                )}
              </View>

              {/* Date Selection */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Date</Text>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <MaterialCommunityIcons name="calendar" size={20} color="#2563EB" />
                  <Text style={styles.dateButtonText}>
                    {selectedDate.toLocaleDateString()}
                  </Text>
                </TouchableOpacity>
                
                {showDatePicker && (
                  <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="default"
                    onChange={(event, date) => {
                      setShowDatePicker(false);
                      if (date) setSelectedDate(date);
                    }}
                    maximumDate={new Date()}
                  />
                )}
              </View>

              {/* Category Selection */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Activity Category</Text>
                <View style={styles.categoriesContainer}>
                  {ACTIVITY_CATEGORIES.map(category => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryChip,
                        selectedCategory === category.id && {
                          backgroundColor: category.color + '20',
                          borderColor: category.color
                        }
                      ]}
                      onPress={() => setSelectedCategory(category.id)}
                    >
                      <MaterialCommunityIcons 
                        name={category.icon as any} 
                        size={16} 
                        color={selectedCategory === category.id ? category.color : '#6B7280'} 
                      />
                      <Text style={[
                        styles.categoryChipText,
                        selectedCategory === category.id && { color: category.color }
                      ]}>
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Notes */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Notes (Optional)</Text>
                <TextInput
                  mode="outlined"
                  multiline
                  numberOfLines={3}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Describe your volunteer work..."
                  style={styles.notesInput}
                />
              </View>

              {/* Submit Button */}
              <Button
                mode="contained"
                onPress={submitSession}
                style={styles.submitButton}
                contentStyle={{ paddingVertical: 8 }}
                labelStyle={styles.submitButtonLabel}
              >
                Log Hours
              </Button>
            </ScrollView>
          </Modal>

          {/* Filter Modal */}
          <Modal
            visible={filterModalVisible}
            onDismiss={() => setFilterModalVisible(false)}
            contentContainerStyle={styles.filterModalContainer}
          >
            <View style={styles.filterModalContent}>
              <Text style={styles.modalTitle}>Filter Sessions</Text>
              
              <Text style={styles.filterLabel}>Time Period</Text>
              <View style={styles.filterOptionsRow}>
                {[
                  { key: 'all', label: 'All Time' },
                  { key: 'week', label: 'Past Week' },
                  { key: 'month', label: 'Past Month' },
                  { key: 'year', label: 'Past Year' }
                ].map(option => (
                  <Chip
                    key={option.key}
                    selected={filterDateRange === option.key}
                    onPress={() => setFilterDateRange(option.key as any)}
                    style={styles.filterChip}
                  >
                    {option.label}
                  </Chip>
                ))}
              </View>

              <Text style={styles.filterLabel}>Category</Text>
              <View style={styles.filterOptionsRow}>
                <Chip
                  selected={!filterCategory}
                  onPress={() => setFilterCategory(null)}
                  style={styles.filterChip}
                >
                  All Categories
                </Chip>
                {ACTIVITY_CATEGORIES.map(category => (
                  <Chip
                    key={category.id}
                    selected={filterCategory === category.id}
                    onPress={() => setFilterCategory(category.id)}
                    style={styles.filterChip}
                  >
                    {category.name}
                  </Chip>
                ))}
              </View>

              <Button
                mode="contained"
                onPress={() => setFilterModalVisible(false)}
                style={styles.filterApplyButton}
              >
                Apply Filters
              </Button>
            </View>
          </Modal>
        </Portal>
      </SafeAreaView>
    </PaperProvider>
  );
};

const createStyles = (theme: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    backgroundColor: theme.card,
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  headerContent: {
    alignItems: 'center',
  },
  totalHoursContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  totalHoursLabel: {
    fontSize: 16,
    color: theme.textSecondary,
    marginBottom: 4,
  },
  totalHoursValue: {
    fontSize: 48,
    fontWeight: '700',
    color: isDark ? '#C855FF' : '#2563EB',
  },
  progressContainer: {
    width: '100%',
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme?.text || '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  awardProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme?.surface || '#F3F4F6',
    borderRadius: 8,
  },
  awardProgressText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  awardProgressHours: {
    fontSize: 14,
    color: theme?.textSecondary || '#6B7280',
    fontWeight: '600',
  },
  sessionsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sessionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sessionsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme?.text || '#1F2937',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: theme?.surface || '#F3F4F6',
    borderRadius: 8,
  },
  filterButtonText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '500',
    color: '#2563EB',
  },
  sessionsList: {
    paddingBottom: 100,
  },
  sessionCard: {
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    backgroundColor: theme?.card || '#FFFFFF',
    borderWidth: 1,
    borderColor: theme?.border || '#E5E7EB',
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
  },
  sessionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sessionInfo: {
    flex: 1,
  },
  organizationName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme?.text || '#1F2937',
    marginBottom: 2,
  },
  categoryName: {
    fontSize: 14,
    color: theme?.textSecondary || '#6B7280',
  },
  sessionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hoursText: {
    fontSize: 18,
    fontWeight: '700',
    color: theme?.primary || '#2563EB',
    marginRight: 12,
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: theme?.surface || '#FEE2E2',
  },
  sessionDetails: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  sessionDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sessionDetailText: {
    marginLeft: 8,
    fontSize: 14,
    color: theme?.textSecondary || '#6B7280',
    flex: 1,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: theme?.primary || '#2563EB',
  },
  fabLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalContainer: {
    backgroundColor: theme?.card || '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 50,
    borderRadius: 16,
    maxHeight: Dimensions.get('window').height * 0.85,
  },
  modalContent: {
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme?.text || '#1F2937',
  },
  formSection: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme?.text || '#1F2937',
    marginBottom: 8,
  },
  searchbar: {
    elevation: 0,
    backgroundColor: theme?.inputBackground || '#F3F4F6',
    borderWidth: 2,
    borderColor: theme?.inputBorder || '#D1D5DB',
    borderRadius: 12,
  },
  organizationResults: {
    marginTop: 8,
    elevation: 4,
    backgroundColor: theme?.card || '#FFFFFF',
    borderWidth: 1,
    borderColor: theme?.border || '#E5E7EB',
  },
  organizationItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme?.divider || '#E5E7EB',
  },
  selectedOrganization: {
    backgroundColor: theme?.categoryBackground || '#DBEAFE',
  },
  organizationTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: theme?.text || '#1F2937',
    marginBottom: 2,
  },
  organizationAddress: {
    fontSize: 14,
    color: theme?.textSecondary || '#6B7280',
  },
  hoursContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hourButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: theme?.inputBackground || '#F3F4F6',
    borderWidth: 2,
    borderColor: theme?.inputBorder || '#E5E7EB',
    minWidth: 60,
    alignItems: 'center',
  },
  selectedHourButton: {
    backgroundColor: theme?.primary || '#2563EB',
    borderColor: theme?.primary || '#2563EB',
  },
  hourButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme?.textSecondary || '#6B7280',
  },
  selectedHourButtonText: {
    color: '#FFFFFF',
  },
  customHourButton: {
    minWidth: 80,
  },
  customHoursInput: {
    marginTop: 12,
    backgroundColor: theme?.card || '#FFFFFF',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: theme?.inputBackground || '#F3F4F6',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: theme?.inputBorder || '#E5E7EB',
  },
  dateButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: theme?.text || '#1F2937',
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme?.inputBackground || '#F3F4F6',
    borderWidth: 2,
    borderColor: theme?.inputBorder || '#E5E7EB',
  },
  categoryChipText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '500',
    color: theme?.textSecondary || '#6B7280',
  },
  notesInput: {
    backgroundColor: theme?.card || '#FFFFFF',
  },
  submitButton: {
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: theme?.primary || '#2563EB',
  },
  submitButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme?.text || '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: theme?.textSecondary || '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 32,
  },
  filterModalContainer: {
    backgroundColor: theme?.card || '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 100,
    borderRadius: 16,
    padding: 20,
  },
  filterModalContent: {
    // Styles handled by container
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme?.text || '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  filterOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  filterChip: {
    backgroundColor: theme?.surface || '#F3F4F6',
  },
  filterApplyButton: {
    marginTop: 20,
    borderRadius: 8,
    backgroundColor: theme?.primary || '#2563EB',
  },
});

export default HoursScreen;