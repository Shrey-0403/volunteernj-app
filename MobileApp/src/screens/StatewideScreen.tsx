import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Modal, Dimensions, Platform, Linking } from 'react-native';
import { useTheme, Text, Card, Searchbar, Portal, Provider as PaperProvider, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAppTheme } from '../contexts/ThemeContext';
import rawOpportunities from '../data/opportunities_with_coords.json';
import { getOrganizationDescription, GENERIC_CATEGORY_DESCRIPTIONS } from '../data/organizationDescriptions';

// Statewide organizations list
const STATEWIDE_ORG_TITLES = [
  'Key Club International - NJ Districts',
  'National Honor Society - NJ Chapters',
  'Interact Club - Rotary Youth Service',
  'STEAMpark - Teen STEM Mentoring',
  'PALS Teen Volunteer Program',
  'Habitat for Humanity - New Jersey',
  'Salvation Army - New Jersey',
  'Boys & Girls Clubs of New Jersey',
  'Boy Scouts of America - New Jersey',
  'Girl Scouts of Central & Southern New Jersey',
  'American Red Cross - Northern New Jersey',
  'American Red Cross - Central New Jersey',
  'American Red Cross - Southern New Jersey',
  'Special Olympics New Jersey',
  'Miracle League of New Jersey',
  'Challenger Sports League',
  'Make-a-Wish New Jersey - Kids For Wish Kids',
  'Sustainable Jersey Youth Corps',
  'Conserve Wildlife Foundation of New Jersey',
  'New Jersey Audubon Society',
  'Senior Planet - New Jersey',
  'Visiting Nurse Service of New Jersey',
  'United Way of Northern New Jersey',
  'Community FoodBank of New Jersey - Hillside',
  'Community FoodBank of New Jersey - Egg Harbor Township',
  'Covenant House New Jersey',
  'Friendship Circle of New Jersey'
];

interface Opportunity {
  title: string;
  address: string;
  website?: string;
  age?: string;
  categories: string[];
  contact?: string;
  lat: number | null;
  lon: number | null;
  display_name?: string | null;
  broadCategories: string[];
  description?: string;
}

// Enhanced description function for statewide organizations
const getEnhancedDescription = (opportunity: any): string => {
  // If opportunity already has a good description, use it
  if (opportunity.description && opportunity.description.length > 50) {
    return opportunity.description;
  }

  // Try to get specific description from our mapping
  const orgDescription = getOrganizationDescription(opportunity.title, opportunity.categories);
  if (orgDescription) {
    return orgDescription.description;
  }

  // Special statewide-focused descriptions
  const statewideDescriptions: Record<string, string> = {
    'Key Club International': 'Lead community service projects as part of the world\'s largest student-led service organization. Develop leadership skills while organizing fundraisers, service events, and advocacy campaigns that impact communities across New Jersey.',
    'American Red Cross': 'Respond to emergencies and support families in crisis as part of America\'s premier disaster relief organization. Gain valuable emergency response skills while providing critical support during your community\'s most challenging moments.',
    'Special Olympics': 'Create joy and build inclusive communities through sports with athletes who have intellectual disabilities. Experience the transformative power of sports while developing empathy, leadership, and understanding of disability advocacy.',
    'Boy Scouts': 'Mentor younger scouts while developing outdoor leadership skills and environmental stewardship. Support character development programs that prepare youth for leadership roles in their communities.',
    'Girl Scouts': 'Empower girls through leadership development and community service. Help facilitate programs that build confidence, entrepreneurship skills, and social awareness in the next generation of female leaders.'
  };

  // Check for statewide organization matches
  for (const [key, desc] of Object.entries(statewideDescriptions)) {
    if (opportunity.title.toLowerCase().includes(key.toLowerCase())) {
      return desc;
    }
  }

  // Ultimate fallback for statewide orgs
  return `Join this statewide volunteer opportunity and make a positive impact across New Jersey. Connect with volunteers from multiple communities while developing leadership skills and contributing to meaningful change throughout the state.`;
};

const StatewideScreen: React.FC = () => {
  const paperTheme = useTheme();
  const { theme, isDark } = useAppTheme();
  const styles = createThemedStyles(theme || {});
  
  const [query, setQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<any>(null);
  
  if (!theme) {
    return null;
  }

  // Filter statewide organizations
  const statewideOpportunities = rawOpportunities.filter((opp: any) => 
    STATEWIDE_ORG_TITLES.includes(opp.title) ||
    (opp.address && (
      opp.address.toLowerCase().includes('various locations') ||
      opp.address.toLowerCase().includes('multiple locations') ||
      opp.address.toLowerCase().includes('throughout nj') ||
      opp.address.toLowerCase().includes('statewide')
    ))
  );

  // Filter by search query
  const filteredOpportunities = query
    ? statewideOpportunities.filter((opp: any) =>
        opp.title.toLowerCase().includes(query.toLowerCase()) ||
        (opp.categories && opp.categories.some((cat: string) => 
          cat.toLowerCase().includes(query.toLowerCase())
        ))
      )
    : statewideOpportunities;

  const openModal = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedOpportunity(null);
  };

  const handleWebsitePress = (url: string) => {
    Linking.openURL(url);
  };

  const handleCallPress = (phone: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    Linking.openURL(`tel:${cleanPhone}`);
  };

  return (
    <PaperProvider>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={[styles.headerGradient, { backgroundColor: theme.header }]}>
            <View style={styles.headerContent}>
              <View style={styles.headerIconContainer}>
                <MaterialCommunityIcons name="map-marker-multiple" size={28} color={theme.textInverse} />
              </View>
              <View style={styles.headerTextContainer}>
                <Text style={[styles.headerTitle, { color: theme.textInverse }]} numberOfLines={1}>
                  Statewide <Text style={[styles.headerTitleAccent, { color: theme.textInverse }]}>Opportunities</Text>
                </Text>
                <Text style={[styles.headerSubtitle, { color: theme.textInverse }]} numberOfLines={2}>
                  Volunteer opportunities available throughout New Jersey
                </Text>
                <View style={styles.headerStats}>
                  <View style={styles.statItem}>
                    <MaterialCommunityIcons name="domain" size={14} color={theme.textInverse} />
                    <Text style={styles.statText}>{statewideOpportunities.length} Statewide Orgs</Text>
                  </View>
                  <View style={styles.statItem}>
                    <MaterialCommunityIcons name="account-group" size={14} color={theme.textInverse} />
                    <Text style={styles.statText}>Any Location</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchSection}>
            <Searchbar
              placeholder="Search statewide opportunities..."
              onChangeText={setQuery}
              value={query}
              style={styles.searchBar}
              iconColor={theme.primary}
              inputStyle={{ color: theme.text }}
            />
          </View>

          {/* Opportunities List */}
          <View style={styles.listContainer}>
            {filteredOpportunities.map((item: any, index: number) => (
              <View key={`${item.title}-${index}`} style={styles.cardContainer}>
                <TouchableOpacity 
                  activeOpacity={0.95} 
                  onPress={() => openModal(item)}
                  style={styles.cardTouchable}
                >
                  <Card style={styles.enhancedResultCard}>
                    {/* Card header */}
                    <View style={styles.cardHeader}>
                      <View style={styles.cardHeaderLeft}>
                        <View style={styles.categoryIndicator}>
                          <MaterialCommunityIcons name="map-marker-multiple" size={20} color="#2563EB" />
                        </View>
                        <Text style={styles.categoryLabel}>Statewide</Text>
                      </View>
                      <View style={styles.statewideBadge}>
                        <MaterialCommunityIcons name="earth" size={14} color="#059669" />
                        <Text style={styles.statewideText}>All NJ</Text>
                      </View>
                    </View>
                    
                    {/* Organization and title */}
                    <View style={styles.cardContent}>
                      <Text style={styles.orgTitle} numberOfLines={1}>{item.title}</Text>
                      <Text style={styles.opportunityTitle} numberOfLines={2}>
                        Statewide Volunteer Program
                      </Text>
                      
                      {/* Description */}
                      <Text style={styles.description} numberOfLines={3}>
                        {getEnhancedDescription(item)}
                      </Text>
                      
                      {/* Location and contact info */}
                      <View style={styles.infoSection}>
                        <View style={styles.infoRow}>
                          <MaterialCommunityIcons name="map-marker-multiple" size={16} color="#059669" />
                          <Text style={styles.infoText} numberOfLines={1}>{item.address}</Text>
                        </View>
                        
                        <View style={styles.infoRow}>
                          <MaterialCommunityIcons name="clock-outline" size={16} color="#2563EB" />
                          <Text style={styles.infoText}>Flexible scheduling</Text>
                          <MaterialCommunityIcons name="account-group" size={16} color="#7C3AED" style={{ marginLeft: 16 }} />
                          <Text style={styles.infoText}>Ages {item.age || '16+'}</Text>
                        </View>
                      </View>
                      
                      {/* Action button */}
                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          style={styles.detailsButton}
                          onPress={() => openModal(item)}
                        >
                          <Text style={styles.detailsButtonText}>View Details</Text>
                          <MaterialCommunityIcons name="arrow-right" size={16} color="#2563EB" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Card>
                </TouchableOpacity>
                <View style={{ height: 12 }} />
              </View>
            ))}

            {filteredOpportunities.length === 0 && (
              <View style={styles.emptyStateContainer}>
                <MaterialCommunityIcons name="map-search" size={64} color={theme.textSecondary} />
                <Text style={styles.emptyStateTitle}>No statewide opportunities found</Text>
                <Text style={styles.emptyStateText}>
                  Try adjusting your search criteria or check back later for new opportunities.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Detail Modal */}
        <Portal>
          <Modal
            visible={modalVisible}
            onDismiss={closeModal}
            contentContainerStyle={styles.modalContainer}
          >
            {selectedOpportunity && (
              <View style={styles.modalContent}>
                <View style={styles.modalDragIndicator}>
                  <View style={styles.dragHandle} />
                </View>
                
                <View style={styles.modalHeader}>
                  <Text style={styles.modalHeaderTitle}>Statewide Opportunity</Text>
                  <TouchableOpacity 
                    onPress={closeModal}
                    style={styles.closeButton}
                  >
                    <MaterialCommunityIcons name="close" size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
                
                <ScrollView 
                  contentContainerStyle={styles.modalScrollContent}
                  showsVerticalScrollIndicator={false}
                >
                  <View style={styles.modalOrgHeader}>
                    <View style={styles.modalOrgIcon}>
                      <MaterialCommunityIcons name="office-building" size={32} color="#2563EB" />
                    </View>
                    <View style={styles.modalOrgInfo}>
                      <Text style={styles.modalOrgName}>{selectedOpportunity.title}</Text>
                      <View style={styles.modalCategoryBadge}>
                        <MaterialCommunityIcons name="earth" size={20} color="#059669" />
                        <Text style={styles.modalCategoryText}>Statewide Program</Text>
                      </View>
                    </View>
                  </View>
                  
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>About This Organization</Text>
                    <Text style={styles.modalDescription}>
                      {getEnhancedDescription(selectedOpportunity)}
                    </Text>
                  </View>
                  
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Details & Requirements</Text>
                    
                    <View style={styles.modalDetailRow}>
                      <MaterialCommunityIcons name="map-marker-multiple" size={20} color="#059669" />
                      <View style={styles.modalDetailContent}>
                        <Text style={styles.modalDetailLabel}>Coverage Area</Text>
                        <Text style={styles.modalDetailText}>{selectedOpportunity.address}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.modalDetailRow}>
                      <MaterialCommunityIcons name="account-group" size={20} color="#7C3AED" />
                      <View style={styles.modalDetailContent}>
                        <Text style={styles.modalDetailLabel}>Age Requirement</Text>
                        <Text style={styles.modalDetailText}>{selectedOpportunity.age || '16 years and older'}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.modalDetailRow}>
                      <MaterialCommunityIcons name="clock-outline" size={20} color="#2563EB" />
                      <View style={styles.modalDetailContent}>
                        <Text style={styles.modalDetailLabel}>Time Commitment</Text>
                        <Text style={styles.modalDetailText}>Flexible scheduling available</Text>
                      </View>
                    </View>
                    
                    {selectedOpportunity.contact && (
                      <View style={styles.modalDetailRow}>
                        <MaterialCommunityIcons name="phone" size={20} color="#EA580C" />
                        <View style={styles.modalDetailContent}>
                          <Text style={styles.modalDetailLabel}>Contact</Text>
                          <TouchableOpacity onPress={() => handleCallPress(selectedOpportunity.contact)}>
                            <Text style={[styles.modalDetailText, styles.linkText]}>{selectedOpportunity.contact}</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                    
                    {selectedOpportunity.website && (
                      <View style={styles.modalDetailRow}>
                        <MaterialCommunityIcons name="web" size={20} color="#0891B2" />
                        <View style={styles.modalDetailContent}>
                          <Text style={styles.modalDetailLabel}>Website</Text>
                          <TouchableOpacity onPress={() => handleWebsitePress(selectedOpportunity.website)}>
                            <Text style={[styles.modalDetailText, styles.linkText]}>Visit organization website</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </View>
                  
                  <View style={styles.modalActions}>
                    {selectedOpportunity.website && (
                      <TouchableOpacity
                        style={styles.primaryActionButton}
                        onPress={() => handleWebsitePress(selectedOpportunity.website)}
                      >
                        <MaterialCommunityIcons name="web" size={20} color="#FFFFFF" />
                        <Text style={styles.primaryActionText}>Visit Website</Text>
                      </TouchableOpacity>
                    )}
                    
                    {selectedOpportunity.contact && (
                      <TouchableOpacity
                        style={styles.secondaryActionButton}
                        onPress={() => handleCallPress(selectedOpportunity.contact)}
                      >
                        <MaterialCommunityIcons name="phone" size={20} color="#2563EB" />
                        <Text style={styles.secondaryActionText}>Call Now</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  
                  <TouchableOpacity
                    style={styles.backToResultsButton}
                    onPress={closeModal}
                  >
                    <MaterialCommunityIcons name="arrow-left" size={20} color={theme.textSecondary} />
                    <Text style={styles.backToResultsText}>Back to Statewide List</Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            )}
          </Modal>
        </Portal>
      </SafeAreaView>
    </PaperProvider>
  );
};

const createThemedStyles = (theme: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },
  headerGradient: {
    width: '100%',
    paddingTop: Platform.OS === 'ios' ? 32 : 16,
    paddingBottom: 20,
    backgroundColor: theme.header,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    minHeight: 60,
  },
  headerIconContainer: {
    position: 'relative',
    marginRight: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    elevation: 4,
  },
  headerTextContainer: {
    flex: 1,
    flexShrink: 1,
    flexDirection: 'column',
    minWidth: 0,
    maxWidth: Dimensions.get('window').width - 104,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.textInverse,
    marginBottom: 4,
    letterSpacing: 0.6,
  },
  headerTitleAccent: {
    color: '#FDE68A',
    fontWeight: '900',
  },
  headerSubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 12,
    flexShrink: 1,
    textAlign: 'left',
    lineHeight: 20,
    fontWeight: '500',
  },
  headerStats: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  statText: {
    fontSize: 12,
    color: theme.textInverse,
    marginLeft: 4,
    fontWeight: '600',
  },
  searchSection: {
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchBar: {
    borderRadius: 12,
    elevation: 1,
    backgroundColor: theme.inputBackground,
  },
  listContainer: {
    flex: 1,
    paddingBottom: 32,
  },
  cardContainer: {
    width: '100%',
    paddingHorizontal: 16,
  },
  cardTouchable: {
    width: '100%',
  },
  enhancedResultCard: {
    borderRadius: 20,
    backgroundColor: theme.card,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    flex: 1,
  },
  statewideBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statewideText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
    marginLeft: 4,
  },
  cardContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  orgTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 4,
    lineHeight: 24,
  },
  opportunityTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.primary,
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: theme.textSecondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  infoSection: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: theme.text,
    marginLeft: 8,
    flex: 1,
  },
  cardActions: {
    borderTopWidth: 1,
    borderTopColor: theme.divider,
    paddingTop: 16,
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.surface,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  detailsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.primary,
    marginRight: 8,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.text,
    marginTop: 24,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  // Modal styles (same as SearchScreen)
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: theme.background,
  },
  modalContent: {
    backgroundColor: theme.background,
    width: '100%',
    height: '100%',
    flex: 1,
  },
  modalDragIndicator: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 16,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: theme.border,
    borderRadius: 2,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
  },
  modalHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: theme.surface,
  },
  modalScrollContent: {
    paddingBottom: Platform.OS === 'ios' ? 50 : 32,
    flexGrow: 1,
  },
  modalOrgHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: theme.surface,
  },
  modalOrgIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  modalOrgInfo: {
    flex: 1,
  },
  modalOrgName: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 8,
    lineHeight: 28,
  },
  modalCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  modalCategoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    marginLeft: 8,
  },
  modalSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 16,
  },
  modalDescription: {
    fontSize: 16,
    color: theme.textSecondary,
    lineHeight: 24,
  },
  modalDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalDetailContent: {
    flex: 1,
    marginLeft: 16,
  },
  modalDetailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    marginBottom: 4,
  },
  modalDetailText: {
    fontSize: 15,
    color: theme.textSecondary,
    lineHeight: 20,
  },
  linkText: {
    color: theme.primary,
    textDecorationLine: 'underline',
  },
  modalActions: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  primaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.primary,
    borderRadius: 16,
    paddingVertical: 18,
    minHeight: 56,
    elevation: 4,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  primaryActionText: {
    color: theme.textInverse,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  secondaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.surface,
    borderRadius: 16,
    paddingVertical: 18,
    minHeight: 56,
    borderWidth: 2,
    borderColor: theme.primary,
  },
  secondaryActionText: {
    color: theme.primary,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  backToResultsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backToResultsText: {
    color: theme.textSecondary,
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default StatewideScreen;