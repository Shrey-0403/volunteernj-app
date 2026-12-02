import React, { useState, useRef } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Modal, ScrollView, Dimensions, Platform, Image, Animated, RefreshControl, Linking, InteractionManager } from 'react-native';
import { useTheme, Text, Card, Searchbar, Avatar, List, Chip, Button, Portal, Provider as PaperProvider, IconButton, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { geocodeTown, testGeocodingAccuracy } from '../utils/geocode';
import { haversineDistance, testDistanceCalculations } from '../utils/haversine';
import rawOpportunities from '../data/opportunities_with_coords.json';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { useAppTheme } from '../contexts/ThemeContext';
import { debounce, runAfterInteractions } from '../utils/performance';
import { getOrganizationDescription, GENERIC_CATEGORY_DESCRIPTIONS } from '../data/organizationDescriptions';
// 1. Add imports for icons and logo
import { MaterialCommunityIcons, FontAwesome5, FontAwesome, Feather, Ionicons, Entypo } from '@expo/vector-icons';
import { Image as RNImage } from 'react-native';

// New Jersey towns list (expanded for better coverage)
const NJ_TOWNS = [
  'Aberdeen', 'Absecon', 'Allendale', 'Allenhurst', 'Allentown', 'Alloway', 'Alpha', 'Andover', 'Asbury Park', 'Atlantic City',
  'Audubon', 'Avalon', 'Barnegat', 'Barrington', 'Bass River', 'Bay Head', 'Bayonne', 'Beach Haven', 'Beachwood', 'Bedminster',
  'Belleville', 'Bellmawr', 'Belmar', 'Belvidere', 'Bergenfield', 'Berkeley', 'Berlin', 'Bernards', 'Bernardsville', 'Beverly',
  'Bloomfield', 'Bloomingdale', 'Bogota', 'Boonton', 'Bordentown', 'Bound Brook', 'Bradley Beach', 'Branchburg', 'Branchville',
  'Brick', 'Bridgeton', 'Bridgewater', 'Brielle', 'Brigantine', 'Brooklawn', 'Buena', 'Burlington', 'Butler', 'Byram',
  'Caldwell', 'Califon', 'Camden', 'Cape May', 'Carlstadt', 'Carneys Point', 'Carteret', 'Cedar Grove', 'Chatham', 'Chester',
  'Cinnaminson', 'Clark', 'Clayton', 'Clementon', 'Cliffside Park', 'Clifton', 'Clinton', 'Closter', 'Collingswood', 'Colts Neck',
  'Cranbury', 'Cranford', 'Cresskill', 'Deal', 'Demarest', 'Denville', 'Deptford', 'Dover', 'Dumont', 'Dunellen', 'Eagleswood',
  'East Amwell', 'East Brunswick', 'East Greenwich', 'East Hanover', 'East Newark', 'East Orange', 'East Rutherford', 'East Windsor',
  'Eastampton', 'Eatontown', 'Edgewater', 'Edison', 'Egg Harbor', 'Elizabeth', 'Elk', 'Elmer', 'Elmwood Park', 'Emerson', 'Englewood',
  'Englewood Cliffs', 'Essex Fells', 'Estell Manor', 'Fair Haven', 'Fair Lawn', 'Fairfield', 'Fairview', 'Fanwood', 'Far Hills',
  'Farmingdale', 'Fieldsboro', 'Flemington', 'Florence', 'Florham Park', 'Folsom', 'Fort Lee', 'Frankford', 'Franklin', 'Franklin Lakes',
  'Fredon', 'Freehold', 'Frelinghuysen', 'Garfield', 'Garwood', 'Gibbsboro', 'Glassboro', 'Glen Gardner', 'Glen Ridge', 'Glen Rock',
  'Gloucester', 'Green', 'Green Brook', 'Greenwich', 'Guttenberg', 'Hackensack', 'Hackettstown', 'Haddon', 'Haddon Heights', 'Haddonfield',
  'Hamburg', 'Hamilton', 'Hammonton', 'Hampton', 'Hanover', 'Harding', 'Hardwick', 'Harmony', 'Harrington Park', 'Harrison', 'Harvey Cedars',
  'Hasbrouck Heights', 'Haworth', 'Hawthorne', 'Hazlet', 'Helmetta', 'High Bridge', 'Highland Park', 'Highlands', 'Hightstown', 'Hillsborough',
  'Hillsdale', 'Hillside', 'Ho-Ho-Kus', 'Hoboken', 'Holmdel', 'Hopatcong', 'Hope', 'Hopewell', 'Howell', 'Independence', 'Interlaken',
  'Irvington', 'Island Heights', 'Jackson', 'Jamesburg', 'Jersey City', 'Keansburg', 'Kearny', 'Kenilworth', 'Keyport', 'Kingwood',
  'Knowlton', 'Lacey', 'Lafayette', 'Lake Como', 'Lakehurst', 'Lakewood', 'Lambertville', 'Laurel Springs', 'Lavallette', 'Lawnside',
  'Lawrence', 'Lebanon', 'Leonia', 'Lincoln Park', 'Linden', 'Lindenwold', 'Linwood', 'Little Egg Harbor', 'Little Falls', 'Little Ferry',
  'Little Silver', 'Livingston', 'Loch Arbour', 'Lodi', 'Logan', 'Long Beach', 'Long Branch', 'Long Hill', 'Longport', 'Lopatcong',
  'Lower Alloways Creek', 'Lower Township', 'Lumberton', 'Lyndhurst', 'Madison', 'Magnolia', 'Mahwah', 'Manalapan', 'Manasquan', 'Manchester',
  'Mannington', 'Mansfield', 'Mantoloking', 'Mantua', 'Manville', 'Maple Shade', 'Maplewood', 'Margate', 'Marlboro', 'Matawan', 'Maurice River',
  'Maywood', 'Medford', 'Medford Lakes', 'Mendham', 'Merchantville', 'Metuchen', 'Middle', 'Middlesex', 'Middletown', 'Midland Park', 'Milford',
  'Millburn', 'Millstone', 'Milltown', 'Millville', 'Mine Hill', 'Monmouth Beach', 'Monroe', 'Montague', 'Montclair', 'Montgomery', 'Montvale',
  'Moonachie', 'Moorestown', 'Morris', 'Morris Plains', 'Morristown', 'Mount Arlington', 'Mount Ephraim', 'Mount Holly', 'Mount Laurel', 'Mount Olive',
  'Mountain Lakes', 'Mountainside', 'Mullica', 'National Park', 'Neptune', 'Netcong', 'New Brunswick', 'New Hanover', 'New Milford', 'New Providence',
  'Newark', 'Newton', 'North Arlington', 'North Bergen', 'North Brunswick', 'North Caldwell', 'North Haledon', 'North Hanover', 'North Plainfield',
  'North Wildwood', 'Norwood', 'Nutley', 'Oakland', 'Oaklyn', 'Ocean', 'Ocean City', 'Ocean Gate', 'Oceanport', 'Ogdensburg', 'Old Bridge',
  'Old Tappan', 'Oradell', 'Orange', 'Oxford', 'Palisades Park', 'Palmyra', 'Paramus', 'Park Ridge', 'Parsippany', 'Passaic', 'Paterson',
  'Paulsboro', 'Peapack and Gladstone', 'Pemberton', 'Pennington', 'Penns Grove', 'Pennsauken', 'Pennsville', 'Perth Amboy', 'Phillipsburg',
  'Pine Beach', 'Pine Hill', 'Pine Valley', 'Piscataway', 'Pitman', 'Plainfield', 'Plainville', 'Pleasantville', 'Plumsted', 'Pohatcong',
  'Point Pleasant', 'Point Pleasant Beach', 'Pompton Lakes', 'Port Republic', 'Princeton', 'Prospect Park', 'Rahway', 'Ramsey', 'Randolph',
  'Raritan', 'Readington', 'Red Bank', 'Ridgefield', 'Ridgefield Park', 'Ridgewood', 'Ringwood', 'River Edge', 'River Vale', 'Riverside',
  'Riverton', 'Robbinsville', 'Rochelle Park', 'Rockaway', 'Rockleigh', 'Rocky Hill', 'Roosevelt', 'Roseland', 'Roselle', 'Roselle Park',
  'Roxbury', 'Rumson', 'Runnemede', 'Saddle Brook', 'Saddle River', 'Salem', 'Sandyston', 'Sayreville', 'Scotch Plains', 'Sea Bright',
  'Sea Girt', 'Sea Isle City', 'Seaside Heights', 'Seaside Park', 'Secaucus', 'Shiloh', 'Ship Bottom', 'Shrewsbury', 'Somerdale', 'Somers Point',
  'Somerville', 'South Amboy', 'South Bound Brook', 'South Brunswick', 'South Hackensack', 'South Harrison', 'South Orange', 'South Plainfield',
  'South River', 'South Toms River', 'Sparta', 'Spring Lake', 'Spring Lake Heights', 'Springfield', 'Stafford', 'Stanhope', 'Stillwater',
  'Stockton', 'Stone Harbor', 'Stow Creek', 'Stratford', 'Summit', 'Surf City', 'Sussex', 'Swedesboro', 'Tabernacle', 'Tavistock', 'Teaneck',
  'Tenafly', 'Teterboro', 'Tewksbury', 'Tinton Falls', 'Toms River', 'Totowa', 'Trenton', 'Tuckerton', 'Union', 'Union Beach', 'Union City',
  'Upper Deerfield', 'Upper Freehold', 'Upper Pittsgrove', 'Upper Saddle River', 'Upper Township', 'Ventnor', 'Vernon', 'Verona', 'Victory Gardens',
  'Vineland', 'Waldwick', 'Wall', 'Wallington', 'Wanaque', 'Warren', 'Washington', 'Watchung', 'Wayne', 'Weehawken', 'Wenonah', 'West Amwell',
  'West Caldwell', 'West Cape May', 'West Deptford', 'West Long Branch', 'West Milford', 'West New York', 'West Orange', 'West Wildwood',
  'West Windsor', 'Westfield', 'Westville', 'Westwood', 'Weymouth', 'Wharton', 'White', 'Wildwood', 'Wildwood Crest', 'Willingboro', 'Winfield',
  'Winslow', 'Wood-Ridge', 'Woodbine', 'Woodbridge', 'Woodbury', 'Woodcliff Lake', 'Woodlynne', 'Woolwich', 'Wrightstown', 'Wyckoff'
];

// Enhanced category mapping with consistent structure
const CATEGORY_MAP: Record<string, string> = {
  // Healthcare
  'Healthcare': 'Healthcare',
  'Patient Care': 'Healthcare',
  'Patient Support': 'Healthcare',
  'Patient Transport': 'Healthcare',
  'Gift Shop': 'Healthcare',
  'Administration': 'Healthcare',
  'Clerical': 'Healthcare',
  'Information Desk': 'Healthcare',
  'Guest Services': 'Healthcare',
  'Junior Volunteer Program': 'Healthcare',
  'Summer Programs': 'Healthcare',
  'Information Services': 'Healthcare',
  // Food Relief
  'Food Distribution': 'Food Relief',
  'Hunger Relief': 'Food Relief',
  'Food Sorting': 'Food Relief',
  'Food Service': 'Food Relief',
  'Community Support': 'Food Relief',
  'FreeStore': 'Food Relief',
  'Pantry': 'Food Relief',
  // Animal Welfare
  'Animal Care': 'Animal Welfare',
  'Shelter Support': 'Animal Welfare',
  'Dog Walking': 'Animal Welfare',
  'Cat Care': 'Animal Welfare',
  // Education & Tutoring
  'Tutoring': 'Education & Tutoring',
  'Tutoring Assistant': 'Education & Tutoring',
  'Academic Support': 'Education & Tutoring',
  'Volunteer Tutoring': 'Education & Tutoring',
  'Reading Support': 'Education & Tutoring',
  'Volunteer Assistance': 'Education & Tutoring',
  'Mentoring': 'Education & Tutoring',
  'Test Prep Assistance': 'Education & Tutoring',
  'Educational Support': 'Education & Tutoring',
  'Student Support': 'Education & Tutoring',
  'Educational Programs': 'Education & Tutoring',
  'Teen Mentoring': 'Education & Tutoring',
  'Education Support': 'Education & Tutoring',
  'Youth Development': 'Education & Tutoring',
  // STEM specific categories
  'STEM Education': 'STEM',
  'Math Support': 'STEM',
  'Math Tutoring Support': 'STEM',
  'Technology Support': 'STEM',
  'Technology Help': 'STEM',
  'Technology Programs': 'STEM',
  'Computer Classes': 'STEM',
  'Peer Tutoring': 'Education & Tutoring',
  'Academic Programs': 'Education & Tutoring',
  // Libraries
  "Library Support": "Libraries",
  "Children's Programs": "Libraries",
  "Summer Reading": "Libraries",
  "Teen Programs": "Libraries",
  "Community Events": "Libraries",
  "Local History": "Libraries",
  "Reading Programs": "Libraries",
  "ESL Programs": "Libraries",
  "Literacy Programs": "Libraries",
  "Computer Classes": "Libraries",
  "Adult Programs": "Libraries",
  // Community Service
  'Community Service': 'Community Service',
  'Various Projects': 'Community Service',
  'Kit Assembly': 'Community Service',
  'Environmental Projects': 'Community Service', // <--- Keep only this one
  'Leadership Development': 'Community Service',
  'International Service': 'Community Service',
  'Homeless Support': 'Community Service',
  'Family Homelessness Support': 'Community Service',
  'Disaster Relief': 'Community Service',
  'Home Building': 'Community Service',
  'Community Development': 'Community Service',
  'Event Assistance': 'Community Service',
  'Youth Programs': 'Community Service', // <--- Keep only this one
  'Youth Mentorship': 'Community Service',
  'Recreation Support': 'Community Service',
  'Meal Delivery': 'Community Service',
  'Senior Support': 'Community Service',
  'Senior Companionship': 'Community Service',
  'Sports Support': 'Community Service',
  'Event Support': 'Community Service',
  'Garden Maintenance': 'Community Service',
  'Museum Support': 'Community Service',
  'Educational Programs': 'Community Service',
  'Outdoor Programs': 'Community Service',
  'Youth Development': 'Community Service',
  'Special Needs Support': 'Community Service',
  'Adaptive Sports': 'Community Service',
  'Special Needs Recreation': 'Community Service',
  'Diabetes Camp Support': 'Community Service',
  'Sustainability': 'Community Service',
  // Seniors & Special Needs
  'Senior Services': 'Seniors & Special Needs',
  'Senior Programs': 'Seniors & Special Needs',
  'Disability Advocacy': 'Seniors & Special Needs',
  // Environment
  'Environment': 'Environment',
  //'Environmental Projects': 'Environment',
  'Trail Maintenance': 'Environment',
  'Bird Conservation': 'Environment',
  'Environmental Advocacy': 'Environment',
  'Beach Cleanups': 'Environment',
  'Wildlife Conservation': 'Environment',
  'Environmental Education': 'Environment',
  'Environmental Conservation': 'Environment',
  // Teen Led
  'Teen Led': 'Teen Led',
  'Teen Activity Center': 'Teen Led',
  'Teen Leadership': 'Teen Led',
  'Teen Mentoring': 'Teen Led',
  'Peer Leadership': 'Teen Led',
};

const BROAD_CATEGORIES = [
  'Healthcare',
  'STEM',
  'Food Relief',
  'Animal Welfare',
  'Education & Tutoring',
  'Libraries',
  'Community Service',
  'Environment',
  'Seniors & Special Needs',
  'Teen Led',
];

// Type for a single opportunity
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
  organization?: string; // Added for new modal
  time?: string; // Added for new modal
  date?: string; // Added for new modal
}
// Type for opportunities with optional distance
interface OpportunityWithDistance extends Opportunity {
  distance?: number;
}

// Statewide organizations list (to exclude from local search)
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

// Generic community service opportunities to exclude
const GENERIC_COMMUNITY_SERVICE_EXCLUSIONS = [
  'Community Service',
  'Various Projects',
  'General Volunteering',
  'Multiple Opportunities'
];

const opportunities: Opportunity[] = rawOpportunities
  .filter((opp: any) => {
    // Exclude statewide organizations (they have their own tab)
    if (STATEWIDE_ORG_TITLES.includes(opp.title)) return false;
    
    // Exclude organizations with statewide addresses
    if (opp.address && (
      opp.address.toLowerCase().includes('various locations') ||
      opp.address.toLowerCase().includes('multiple locations') ||
      opp.address.toLowerCase().includes('throughout nj') ||
      opp.address.toLowerCase().includes('statewide')
    )) return false;
    
    // Exclude generic community service opportunities
    if (opp.categories && opp.categories.some((cat: string) => 
      GENERIC_COMMUNITY_SERVICE_EXCLUSIONS.includes(cat)
    )) return false;
    
    return true;
  })
  .map((opp: any) => {
    const mappedCategories = (opp.categories || []).map((cat: string) => CATEGORY_MAP[cat] || 'Other');
    
    // Special case: STEAMpark should only appear in STEM and Teen Led, not Education & Tutoring
    if (opp.title.toLowerCase().includes('steampark')) {
      return {
        ...opp,
        broadCategories: ['STEM', 'Teen Led']
      };
    }
    
    // Special case: If an organization has both technology and senior programs, prioritize seniors
    if (opp.title.toLowerCase().includes('senior') && 
        mappedCategories.includes('STEM') && 
        mappedCategories.includes('Seniors & Special Needs')) {
      // Remove STEM and keep only Seniors & Special Needs for senior-focused organizations
      const filteredCategories = mappedCategories.filter(cat => cat !== 'STEM');
      return {
        ...opp,
        broadCategories: Array.from(new Set(filteredCategories))
      };
    }
    
    return {
      ...opp,
      broadCategories: Array.from(new Set(mappedCategories))
    };
  });

// Enhanced description function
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

  // Fall back to category-based generic descriptions
  const primaryCategory = opportunity.broadCategories?.[0] || opportunity.categories?.[0];
  const categoryMapping: Record<string, string> = {
    'Healthcare': 'HEALTHCARE',
    'Libraries': 'LIBRARIES', 
    'Food Relief': 'FOOD_RELIEF',
    'Animal Welfare': 'ANIMAL_WELFARE',
    'Education & Tutoring': 'EDUCATION',
    'Environment': 'ENVIRONMENT',
    'Community Service': 'COMMUNITY_SERVICE'
  };

  const mappedCategory = categoryMapping[primaryCategory];
  if (mappedCategory && GENERIC_CATEGORY_DESCRIPTIONS[mappedCategory.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())]) {
    const genericDesc = GENERIC_CATEGORY_DESCRIPTIONS[mappedCategory.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())];
    return genericDesc.description;
  }

  // Ultimate fallback
  return `Join this meaningful volunteer opportunity at ${opportunity.title} and make a positive impact in your community. Develop valuable skills while contributing to important work that benefits those in need.`;
};

const HEADER_GRADIENT = ['#1976D2', '#63a4ff'];

// Enhanced category grid with professional icons and colors
const CATEGORY_GRID = [
  { 
    key: 'Environment', 
    label: 'Environmental', 
    icon: <MaterialCommunityIcons name="leaf" size={24} color="#059669" />, 
    color: '#059669',
    bgColor: '#D1FAE5'
  },
  { 
    key: 'Education & Tutoring', 
    label: 'Education', 
    icon: <Feather name="book-open" size={24} color="#DC2626" />, 
    color: '#DC2626',
    bgColor: '#FEE2E2'
  },
  { 
    key: 'Healthcare', 
    label: 'Healthcare', 
    icon: <MaterialCommunityIcons name="medical-bag" size={24} color="#2563EB" />, 
    color: '#2563EB',
    bgColor: '#DBEAFE'
  },
  { 
    key: 'STEM', 
    label: 'STEM', 
    icon: <MaterialCommunityIcons name="calculator" size={24} color="#7C2D12" />, 
    color: '#7C2D12',
    bgColor: '#FED7AA'
  },
  { 
    key: 'Community Service', 
    label: 'Community', 
    icon: <MaterialCommunityIcons name="account-group" size={24} color="#7C3AED" />, 
    color: '#7C3AED',
    bgColor: '#EDE9FE'
  },
  { 
    key: 'Animal Welfare', 
    label: 'Animal Care', 
    icon: <MaterialCommunityIcons name="paw" size={24} color="#EA580C" />, 
    color: '#EA580C',
    bgColor: '#FED7AA'
  },
  { 
    key: 'Food Relief', 
    label: 'Food Services', 
    icon: <MaterialCommunityIcons name="food" size={24} color="#CA8A04" />, 
    color: '#CA8A04',
    bgColor: '#FEF3C7'
  },
  { 
    key: 'Seniors & Special Needs', 
    label: 'Senior Care', 
    icon: <MaterialCommunityIcons name="account-heart" size={24} color="#BE185D" />, 
    color: '#BE185D',
    bgColor: '#FCE7F3'
  },
  { 
    key: 'Libraries', 
    label: 'Libraries', 
    icon: <MaterialCommunityIcons name="library" size={24} color="#0891B2" />, 
    color: '#0891B2',
    bgColor: '#CFFAFE'
  },
  { 
    key: 'Teen Led', 
    label: 'Teen Led', 
    icon: <MaterialCommunityIcons name="account-group" size={24} color="#9333EA" />, 
    color: '#9333EA',
    bgColor: '#F3E8FF'
  },
];

const SearchScreen: React.FC = () => {
  const paperTheme = useTheme();
  const { theme, isDark } = useAppTheme();
  const styles = createThemedStyles(theme || {});
  
  if (!theme) {
    return null;
  }
  
  const [townQuery, setTownQuery] = useState('');
  const [showTownDropdown, setShowTownDropdown] = useState(false);
  const [selectedTown, setSelectedTown] = useState('');
  const [townCoords, setTownCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [searchPressed, setSearchPressed] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<any>(null);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Distance filter states
  const [selectedDistance, setSelectedDistance] = useState<number | null>(null); // null means "Any Distance"
  const [anyDistance, setAnyDistance] = useState(true);
  
  // Run comprehensive tests on component mount
  React.useEffect(() => {
    testDistanceCalculations();
    // Also test geocoding accuracy (async)
    testGeocodingAccuracy().catch(console.error);
  }, []);
  
  // Animation references - separate native and non-native animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [searchSectionExpanded, setSearchSectionExpanded] = useState(true);

  // Autofill suggestions for towns
  const filteredTowns = townQuery.length > 0
    ? NJ_TOWNS.filter(town =>
        town.toLowerCase().startsWith(townQuery.trim().toLowerCase())
      ).slice(0, 8)
    : [];

  React.useEffect(() => {
    if (selectedTown) {
      setIsGeocoding(true);
      geocodeTown(selectedTown)
        .then(result => {
          if (result) {
            console.log(`[SearchScreen] Town coords for "${selectedTown}":`, result);
            setTownCoords({ lat: result.lat, lon: result.lon });
          } else {
            console.error(`[SearchScreen] Failed to geocode "${selectedTown}"`);
            setTownCoords(null);
          }
        })
        .finally(() => setIsGeocoding(false));
    } else {
      setTownCoords(null);
    }
    setSearchPressed(false);
  }, [selectedTown]);
  
  // Animation effect for search section compression
  React.useEffect(() => {
    if (searchPressed) {
      setSearchSectionExpanded(false);
      Animated.timing(fadeAnim, {
        toValue: 0.9,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } else {
      setSearchSectionExpanded(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [searchPressed]);

  // Debug: log selectedTown and townQuery
  React.useEffect(() => {
    console.log('selectedTown:', selectedTown, 'townQuery:', townQuery);
  }, [selectedTown, townQuery]);

  // 3. Ensure filtering and sorting is case-insensitive and by proximity
  const filteredAndSortedOpps: OpportunityWithDistance[] = React.useMemo(() => {
    if (!searchPressed || !townCoords) return [];
    
    console.log(`[SearchScreen] Filtering opportunities for town coords:`, townCoords);
    console.log(`[SearchScreen] Distance filter - Any Distance: ${anyDistance}, Selected Distance: ${selectedDistance}`);
    
    let filtered = opportunities.filter(opp => {
      const hasCoords = opp.lat != null && opp.lon != null;
      // Allow organizations with "Various locations" or statewide programs
      const isStatewideOrg = opp.address && (
        opp.address.toLowerCase().includes('various locations') ||
        opp.address.toLowerCase().includes('multiple locations') ||
        opp.address.toLowerCase().includes('throughout nj') ||
        opp.address.toLowerCase().includes('statewide')
      );
      
      const matchesQuery = query ? (
        opp.title.toLowerCase().includes(query.toLowerCase()) ||
        opp.address.toLowerCase().includes(query.toLowerCase()) ||
        (opp.broadCategories && opp.broadCategories.some((cat: string) => cat.toLowerCase().includes(query.toLowerCase())))
      ) : true;
      const matchesCategory = selectedCategory ? opp.broadCategories.map(c => c.toLowerCase()).includes(selectedCategory.toLowerCase()) : true;
      
      // Distance filtering - always include statewide organizations
      let matchesDistance = true;
      if (!anyDistance && selectedDistance && hasCoords && !isStatewideOrg && opp.lat !== null && opp.lon !== null) {
        const distanceKm = haversineDistance(townCoords.lat, townCoords.lon, opp.lat, opp.lon);
        const distanceMiles = distanceKm * 0.621371;
        matchesDistance = distanceMiles <= selectedDistance;
      }
      
      return (hasCoords || isStatewideOrg) && matchesQuery && matchesCategory && matchesDistance;
    });
    
    console.log(`[SearchScreen] ${filtered.length} opportunities match filters`);
    
    filtered = filtered
      .map(opp => {
        if (opp.lat != null && opp.lon != null) {
          const distanceKm = haversineDistance(townCoords.lat, townCoords.lon, opp.lat, opp.lon);
          const distanceMiles = Math.round(distanceKm * 0.621371 * 10) / 10;
          
          // Debug specific organizations
          if (opp.title.includes('PALS') || opp.title.includes('Marlboro')) {
            console.log(`[SearchScreen] Distance to ${opp.title}:`, {
              userCoords: townCoords,
              orgCoords: { lat: opp.lat, lon: opp.lon },
              distanceKm: distanceKm.toFixed(2),
              distanceMiles: distanceMiles.toFixed(1)
            });
          }
          
          return {
            ...opp,
            distance: distanceMiles
          };
        }
        
        // Handle statewide organizations - they get special priority
        const isStatewideOrg = opp.address && (
          opp.address.toLowerCase().includes('various locations') ||
          opp.address.toLowerCase().includes('multiple locations') ||
          opp.address.toLowerCase().includes('throughout nj') ||
          opp.address.toLowerCase().includes('statewide')
        );
        
        if (isStatewideOrg) {
          return {
            ...opp,
            distance: -1 // Special value for statewide orgs
          };
        }
        
        return { ...opp, distance: undefined };
      })
      .sort((a, b) => {
        // Statewide organizations (distance = -1) appear first
        if (a.distance === -1 && b.distance !== -1) return -1;
        if (b.distance === -1 && a.distance !== -1) return 1;
        if (a.distance === -1 && b.distance === -1) return 0;
        
        return (a.distance ?? 99999) - (b.distance ?? 99999);
      });
    
    console.log(`[SearchScreen] Top 5 closest opportunities:`, 
      filtered.slice(0, 5).map(opp => ({ 
        title: opp.title, 
        distance: opp.distance === -1 ? 'Statewide' : (opp.distance?.toFixed(1) + ' mi')
      }))
    );
    
    return filtered;
  }, [query, selectedCategory, townCoords, searchPressed, anyDistance, selectedDistance]);

  // Debounced search to prevent excessive operations
  const debouncedSearch = React.useMemo(
    () => debounce(() => {
      setSearchPressed(true);
    }, 500),
    []
  );

  // Handle search with animation
  const handleSearch = () => {
    setIsLoading(true);
    
    // Use InteractionManager to prevent blocking UI
    runAfterInteractions(() => {
      debouncedSearch();
      setTimeout(() => {
        setIsLoading(false);
      }, 300);
    });
  };
  
  // Pull to refresh functionality
  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);
  
  // Handle category selection with animation
  const handleCategorySelect = (categoryKey: string) => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start();
    
    setSelectedCategory(selectedCategory === categoryKey ? null : categoryKey);
  };
  
  const openModal = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setModalVisible(true);
  };
  
  const closeModal = () => {
    setModalVisible(false);
    setSelectedOpportunity(null);
  };
  
  // Handle external links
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
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >
        {/* Enhanced Header with gradient and professional styling */}
        <View style={[styles.headerGradient, { backgroundColor: theme.header }]}>
          <View style={styles.headerContent}>
            <View style={styles.headerIconContainer}>
              <MaterialCommunityIcons name="heart-multiple" size={28} color={theme.textInverse} />
              <MaterialCommunityIcons name="magnify" size={20} color={theme.textInverse} style={styles.searchIconOverlay} />
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={[styles.headerTitle, { color: theme.textInverse }]} numberOfLines={1} ellipsizeMode="tail">
                Volunteer<Text style={[styles.headerTitleAccent, { color: theme.textInverse }]}>NJ</Text>
              </Text>
              <Text style={[styles.headerSubtitle, { color: theme.textInverse }]} numberOfLines={2} ellipsizeMode="tail">
                Connecting hearts, building communities across New Jersey
              </Text>
              <View style={styles.headerStats}>
                <View style={styles.statItem}>
                  <MaterialCommunityIcons name="domain" size={14} color={theme.textInverse} />
                  <Text style={styles.statText}>120+ Opportunities</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <MaterialCommunityIcons name="map-marker-multiple" size={14} color={theme.textInverse} />
                  <Text style={styles.statText}>23 Counties</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <MaterialCommunityIcons name="star-circle" size={14} color={theme.textInverse} />
                  <Text style={styles.statText}>105 Categories</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
        {/* Optional hero illustration */}
        {/* <View style={styles.heroContainer}>
          <RNImage source={require('../assets/hero_volunteers.png')} style={styles.heroImage} resizeMode="contain" />
        </View> */}
        {/* (Hero image placeholder: add an image here in the future if desired) */}
        {/* 3. Replace searchCardWrapper with a new search form section */}
        {/* Enhanced search form with animations */}
        <View style={[
          styles.searchSection,
          searchSectionExpanded ? styles.searchSectionExpanded : styles.searchSectionCompressed
        ]}>
          {!searchPressed ? (
            <Card style={styles.searchCard}>
              {/* Town selector with improved styling */}
              <View style={{ position: 'relative', width: '100%', marginBottom: showTownDropdown && filteredTowns.length > 0 ? 180 : 16 }}>
                <Text style={styles.sectionTitle}>Select Your Location</Text>
                <CustomInput
                  label="Town or City"
                  value={townQuery}
                  onChangeText={text => {
                    setTownQuery(text);
                    setShowTownDropdown(true);
                    setSelectedTown('');
                  }}
                  placeholder="Start typing your town name..."
                  required
                />
                {showTownDropdown && filteredTowns.length > 0 && (
                  <Card style={styles.dropdownCardFixed}>
                    <ScrollView style={{ maxHeight: 200 }}>
                      {filteredTowns.map(town => (
                        <List.Item
                          key={town}
                          title={town}
                          left={() => <MaterialCommunityIcons name="map-marker" size={20} color="#059669" />}
                          onPress={() => {
                            setTownQuery(town);
                            setSelectedTown(town);
                            setShowTownDropdown(false);
                          }}
                          titleStyle={{ fontSize: 16, color: theme.text }}
                          style={styles.dropdownItem}
                        />
                      ))}
                    </ScrollView>
                  </Card>
                )}
              </View>
              
              {/* Category selection with enhanced design */}
              <Text style={styles.sectionTitle}>Choose Volunteer Type</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 20 }}
                contentContainerStyle={styles.categoryScrollContainer}
              >
                {CATEGORY_GRID.map(cat => (
                  <View key={cat.key}>
                    <TouchableOpacity
                      style={[
                        styles.categoryButtonNew,
                        selectedCategory === cat.key && {
                          backgroundColor: cat.color,
                          borderColor: cat.color,
                        }
                      ]}
                      onPress={() => handleCategorySelect(cat.key)}
                      activeOpacity={0.8}
                      accessibilityLabel={`Select ${cat.label} category`}
                      accessibilityRole="button"
                    >
                      <View style={[
                        styles.categoryIconContainer,
                        selectedCategory === cat.key ? { backgroundColor: 'rgba(255,255,255,0.2)' } : { backgroundColor: cat.bgColor }
                      ]}>
                        {React.cloneElement(cat.icon, {
                          color: selectedCategory === cat.key ? '#FFFFFF' : cat.color
                        })}
                      </View>
                      <Text style={[
                        styles.categoryButtonTextNew,
                        selectedCategory === cat.key && { color: '#FFFFFF', fontWeight: '600' }
                      ]}>
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
              
              {/* Distance Selection */}
              <Text style={styles.sectionTitle}>Maximum Distance</Text>
              <View style={styles.distanceContainer}>
                <TouchableOpacity
                  style={[
                    styles.distanceOption,
                    anyDistance && styles.selectedDistanceOption
                  ]}
                  onPress={() => {
                    setAnyDistance(true);
                    setSelectedDistance(null);
                  }}
                  accessibilityLabel="Any distance option"
                >
                  <MaterialCommunityIcons 
                    name="map-marker-radius" 
                    size={20} 
                    color={anyDistance ? '#FFFFFF' : '#2563EB'} 
                  />
                  <Text style={[
                    styles.distanceOptionText,
                    anyDistance && styles.selectedDistanceOptionText
                  ]}>
                    Any Distance
                  </Text>
                </TouchableOpacity>
                
                {[5, 10, 25, 50, 100].map(distance => (
                  <TouchableOpacity
                    key={distance}
                    style={[
                      styles.distanceOption,
                      selectedDistance === distance && styles.selectedDistanceOption
                    ]}
                    onPress={() => {
                      setAnyDistance(false);
                      setSelectedDistance(distance);
                    }}
                    accessibilityLabel={`${distance} miles maximum distance`}
                  >
                    <MaterialCommunityIcons 
                      name="map-marker-distance" 
                      size={20} 
                      color={selectedDistance === distance ? '#FFFFFF' : '#2563EB'} 
                    />
                    <Text style={[
                      styles.distanceOptionText,
                      selectedDistance === distance && styles.selectedDistanceOptionText
                    ]}>
                      {distance} mi
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              {/* Validation message */}
              {(!selectedTown || !selectedCategory) && (
                <View style={styles.validationContainer}>
                  <MaterialCommunityIcons name="information" size={16} color="#DC2626" />
                  <Text style={styles.validationText}>Please select both a location and volunteer type to continue.</Text>
                </View>
              )}
              
              {/* Search button with loading state */}
              <CustomButton
                title={isGeocoding ? 'Getting location...' : isLoading ? 'Searching nearby...' : 'Find Volunteer Opportunities'}
                onPress={handleSearch}
                disabled={!selectedTown || !selectedCategory || isGeocoding || isLoading}
                style={styles.searchButton}
                icon={isLoading ? undefined : 'magnify'}
              />
              
              {isLoading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#2563EB" />
                  <Text style={styles.loadingText}>Finding volunteer opportunities in {selectedTown}...</Text>
                </View>
              )}
            </Card>
          ) : (
            // Compressed search bar
            <View style={styles.compressedSearchBar}>
              <View style={styles.compressedSearchRow}>
                <MaterialCommunityIcons name="map-marker" size={18} color="#2563EB" />
                <Text style={styles.compressedSearchText}>{selectedTown}</Text>
                <Text style={styles.compressedDivider}>•</Text>
                <Text style={styles.compressedSearchText}>
                  {CATEGORY_GRID.find(c => c.key === selectedCategory)?.label || 'Category'}
                </Text>
                <Text style={styles.compressedDivider}>•</Text>
                <Text style={styles.compressedSearchText}>
                  {anyDistance ? 'Any Distance' : `${selectedDistance} mi`}
                </Text>
                <TouchableOpacity 
                  onPress={() => {
                    setSearchPressed(false);
                  }} 
                  style={styles.editButton}
                  accessibilityLabel="Edit search criteria"
                >
                  <Feather name="edit-3" size={16} color="#2563EB" />
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
        {/* Results section when search is active */}
        {searchPressed && (
          <View style={{ width: '100%', minHeight: 400 }}>
            {filteredAndSortedOpps.map((item, index) => (
              <View key={`${item.title}-${item.address}-${index}`} style={styles.cardContainer}>
                <TouchableOpacity 
                  activeOpacity={0.95} 
                  onPress={() => openModal(item)}
                  style={styles.cardTouchable}
                  accessibilityLabel={`View details for ${item.title}`}
                  accessibilityRole="button"
                >
                  <Card style={styles.enhancedResultCard}>
                    {/* Card header with distance and category */}
                    <View style={styles.cardHeader}>
                      <View style={styles.cardHeaderLeft}>
                        <View style={[
                          styles.categoryIndicator,
                          { backgroundColor: CATEGORY_GRID.find(c => c.key === item.broadCategories[0])?.bgColor || theme.categoryBackground }
                        ]}>
                          {CATEGORY_GRID.find(c => c.key === item.broadCategories[0])?.icon || 
                           <MaterialCommunityIcons name="help" size={20} color={theme.textSecondary} />}
                        </View>
                        <Text style={styles.categoryLabel}>
                          {CATEGORY_GRID.find(c => c.key === item.broadCategories[0])?.label || 'Other'}
                        </Text>
                      </View>
                      {(item.distance !== undefined && item.distance !== null) && (
                        <View style={styles.distanceBadge}>
                          <MaterialCommunityIcons 
                            name={item.distance === -1 ? "map-marker" : "map-marker-distance"} 
                            size={14} 
                            color="#059669" 
                          />
                          <Text style={styles.distanceText}>
                            {item.distance === -1 ? 'Statewide' : `${item.distance.toFixed(1)} mi away`}
                          </Text>
                        </View>
                      )}
                    </View>
                    
                    {/* Organization and title */}
                    <View style={styles.cardContent}>
                      <Text style={styles.orgTitle} numberOfLines={1}>{item.title}</Text>
                      <Text style={styles.opportunityTitle} numberOfLines={2}>
                        Volunteer Opportunity
                      </Text>
                      
                      {/* Description */}
                      <Text style={styles.description} numberOfLines={3}>
                        {getEnhancedDescription(item)}
                      </Text>
                      
                      {/* Location and contact info */}
                      <View style={styles.infoSection}>
                        <View style={styles.infoRow}>
                          <MaterialCommunityIcons name="map-marker" size={16} color="#059669" />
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
                          accessibilityLabel="View full details"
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
            {filteredAndSortedOpps.length === 0 && (
              <View style={styles.emptyStateContainer}>
                <MaterialCommunityIcons name="map-search" size={64} color={theme.textSecondary} />
                <Text style={styles.emptyStateTitle}>No opportunities found</Text>
                <Text style={styles.emptyStateText}>
                  Try adjusting your search criteria or check back later for new opportunities.
                </Text>
                <TouchableOpacity 
                  style={styles.retryButton}
                  onPress={() => setSearchPressed(false)}
                >
                  <Text style={styles.retryButtonText}>Modify Search</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        </ScrollView>

        {/* Enhanced Detail Modal */}
        <Portal>
          <Modal
            visible={modalVisible}
            onDismiss={closeModal}
            contentContainerStyle={styles.modalContainer}
          >
            {selectedOpportunity && (
              <View style={styles.modalContent}>
                {/* Modal drag indicator */}
                <View style={styles.modalDragIndicator}>
                  <View style={styles.dragHandle} />
                </View>
                
                {/* Modal header with close button */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalHeaderTitle}>Opportunity Details</Text>
                  <TouchableOpacity 
                    onPress={closeModal}
                    style={styles.closeButton}
                    accessibilityLabel="Close details"
                  >
                    <MaterialCommunityIcons name="close" size={24} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
                
                <ScrollView 
                  contentContainerStyle={styles.modalScrollContent}
                  showsVerticalScrollIndicator={false}
                >
                  {/* Organization header */}
                  <View style={styles.modalOrgHeader}>
                    <View style={styles.modalOrgIcon}>
                      <MaterialCommunityIcons name="office-building" size={32} color="#2563EB" />
                    </View>
                    <View style={styles.modalOrgInfo}>
                      <Text style={styles.modalOrgName}>{selectedOpportunity.title}</Text>
                      <View style={styles.modalCategoryBadge}>
                        {CATEGORY_GRID.find(c => c.key === selectedOpportunity.broadCategories[0])?.icon || <MaterialCommunityIcons name="help" size={20} color={theme.textSecondary} />}
                        <Text style={styles.modalCategoryText}>
                          {CATEGORY_GRID.find(c => c.key === selectedOpportunity.broadCategories[0])?.label || 'Community Service'}
                        </Text>
                      </View>
                    </View>
                  </View>
                  
                  {/* Description section */}
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>About This Opportunity</Text>
                    <Text style={styles.modalDescription}>
                      {getEnhancedDescription(selectedOpportunity)}
                    </Text>
                  </View>
                  
                  {/* Details section */}
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Details & Requirements</Text>
                    
                    <View style={styles.modalDetailRow}>
                      <MaterialCommunityIcons name="map-marker" size={20} color="#059669" />
                      <View style={styles.modalDetailContent}>
                        <Text style={styles.modalDetailLabel}>Location</Text>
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
                  
                  {/* Action buttons */}
                  <View style={styles.modalActions}>
                    {selectedOpportunity.website && (
                      <TouchableOpacity
                        style={styles.primaryActionButton}
                        onPress={() => handleWebsitePress(selectedOpportunity.website)}
                        accessibilityLabel="Visit website to apply"
                      >
                        <MaterialCommunityIcons name="web" size={20} color="#FFFFFF" />
                        <Text style={styles.primaryActionText}>Visit Website</Text>
                      </TouchableOpacity>
                    )}
                    
                    {selectedOpportunity.contact && (
                      <TouchableOpacity
                        style={styles.secondaryActionButton}
                        onPress={() => handleCallPress(selectedOpportunity.contact)}
                        accessibilityLabel="Call organization"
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
                    <Text style={styles.backToResultsText}>Back to Results</Text>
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

// Create theme-aware styles function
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
  headerActions: {
    marginLeft: 12,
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
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  searchIconOverlay: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    padding: 3,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  headerTextContainer: {
    flex: 1,
    flexShrink: 1,
    flexDirection: 'column',
    minWidth: 0,
    maxWidth: Dimensions.get('window').width - 104, // icon size + margins
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.textInverse,
    marginBottom: 4,
    letterSpacing: 0.6,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  headerTitleAccent: {
    color: '#FDE68A',
    fontWeight: '900',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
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
  statDivider: {
    display: 'none', // Hide dividers since we're using individual containers
  },
  searchCardWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: -32,
    zIndex: 2,
  },
  searchCard: {
    width: '100%',
    borderRadius: 20,
    padding: 24,
    marginBottom: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    backgroundColor: theme.card,
  },
  dropdownCardPortal: {
    position: 'absolute',
    top: 70,
    left: '2%',
    width: '96%',
    zIndex: 1000,
    borderRadius: 12,
    elevation: 8,
    backgroundColor: theme.card,
    maxHeight: 240,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    alignSelf: 'center',
  },
  chipScroll: {
    marginVertical: 8,
    maxHeight: 40,
  },
  filterIcon: {
    marginLeft: 8,
    marginTop: 0,
    backgroundColor: 'transparent',
  },
  filterModalContent: {
    backgroundColor: theme.card,
    borderRadius: 12,
    padding: 20,
    width: Dimensions.get('window').width * 0.9,
    alignSelf: 'center',
    maxHeight: Dimensions.get('window').height * 0.7,
  },
  chipRowModal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    marginTop: 2,
  },
  filterApplyButton: {
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: theme.primary,
    alignSelf: 'center',
    width: 120,
  },
  container: {
    flex: 1,
    backgroundColor: theme.background,
    paddingHorizontal: 12,
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
    paddingBottom: 8,
  },
  label: {
    fontSize: 15,
    color: theme.primary,
    fontWeight: '600',
    marginLeft: 4,
    marginTop: 8,
    marginBottom: 2,
  },
  searchBar: {
    marginBottom: 8,
    zIndex: 1,
    borderRadius: 12,
    elevation: 1,
    backgroundColor: theme.inputBackground,
  },
  relativeBox: {
    position: 'relative',
    zIndex: 2,
    marginBottom: 8,
  },
  dropdownCard: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    zIndex: 100,
    borderRadius: 12,
    elevation: 6,
    backgroundColor: theme.card,
    maxHeight: 240,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    marginTop: 2,
  },
  chip: {
    marginRight: 6,
    marginBottom: 6,
    backgroundColor: theme.categoryBackground,
  },
  searchButton: {
    marginVertical: 10,
    borderRadius: 16,
    backgroundColor: theme.primary,
    width: '100%',
    minWidth: 280,
  },
  geocodingText: {
    color: theme.primary,
    fontSize: 15,
    marginBottom: 8,
    marginLeft: 4,
  },
  noOppsContainer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 8,
  },
  noOppsIcon: {
    backgroundColor: theme.categoryBackground,
    marginBottom: 8,
  },
  flatList: {
    flex: 1,
    width: '100%',
    maxHeight: Dimensions.get('window').height * 0.82,
    alignSelf: 'center',
  },
  cardTouchable: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 0,
  },
  card: {
    width: Dimensions.get('window').width * 0.93,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 4,
    backgroundColor: theme.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    alignSelf: 'center',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
    marginTop: 2,
  },
  cardCategoryChip: {
    marginRight: 6,
    marginBottom: 4,
    backgroundColor: theme.categoryBackground,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 15,
    color: theme.text,
    marginTop: 2,
    marginBottom: 2,
  },
  link: {
    color: theme.primary,
    textDecorationLine: 'underline',
    marginBottom: 2,
  },
  contact: {
    color: theme.textSecondary,
    marginBottom: 2,
  },
  age: {
    color: theme.success,
    marginBottom: 2,
  },
  // Enhanced empty state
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
  retryButton: {
    backgroundColor: theme.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  retryButtonText: {
    color: theme.textInverse,
    fontSize: 16,
    fontWeight: '600',
  },
  // Enhanced modal styles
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
    paddingBottom: 16, // Increased spacing below drag handle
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
    paddingVertical: 20, // Increased vertical padding to move title and X button down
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
    paddingBottom: Platform.OS === 'ios' ? 50 : 32, // Extra padding for iPhone home indicator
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
    paddingBottom: Platform.OS === 'ios' ? 40 : 20, // Extra bottom padding for iPhone home indicator
  },
  primaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.primary,
    borderRadius: 16,
    paddingVertical: 18, // Increased for better touch target
    minHeight: 56, // Ensure minimum touch target size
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
    paddingVertical: 18, // Increased for better touch target
    minHeight: 56, // Ensure minimum touch target size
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
  modalDescriptionDuplicate: {
    fontSize: 16,
    color: theme.text,
    marginBottom: 10,
  },
  modalDetails: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 5,
  },
  listContent: {
    paddingBottom: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  heroContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  heroImage: {
    width: '100%',
    height: 150,
  },
  searchSection: {
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchSectionExpanded: {
    minHeight: 400,
  },
  searchSectionCompressed: {
    minHeight: 80,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    width: '100%',
  },
  categoryGridContent: {
    paddingVertical: 8,
  },
  // New category button styles
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.text,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  categoryScrollContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  categoryButtonNew: {
    flexDirection: 'column',
    alignItems: 'center',
    marginRight: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: theme.card,
    borderWidth: 2,
    borderColor: theme.border,
    minWidth: 100,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  categoryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryButtonTextNew: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.text,
    textAlign: 'center',
    lineHeight: 16,
  },
  
  // Distance Selection Styles
  distanceContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
    gap: 8,
  },
  distanceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: theme.card,
    borderWidth: 2,
    borderColor: theme.border,
    minWidth: 90,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectedDistanceOption: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  distanceOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    marginLeft: 8,
  },
  selectedDistanceOptionText: {
    color: '#FFFFFF',
  },
  compressedSearchBar: {
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 12,
    marginTop: 8,
  },
  compressedSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.card,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  compressedSearchText: {
    fontSize: 15,
    color: theme.text,
    fontWeight: '600',
    marginHorizontal: 8,
  },
  compressedDivider: {
    fontSize: 16,
    color: theme.textSecondary,
    marginHorizontal: 8,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginLeft: 16,
  },
  editButtonText: {
    color: theme.primary,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  // Enhanced result card styles
  cardContainer: {
    width: '100%',
    paddingHorizontal: 16,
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
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.distanceBadge,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.distanceBadgeText,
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
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  orgLogoBox: {
    backgroundColor: theme.categoryBackground,
    borderRadius: 10,
    padding: 8,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.categoryBackground,
    borderRadius: 15,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  categoryBadgeText: {
    fontSize: 12,
    color: theme.text,
    marginLeft: 6,
  },
  orgName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: 4,
    paddingHorizontal: 12,
  },
  oppTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.primary,
    marginBottom: 4,
    paddingHorizontal: 12,
  },
  oppDesc: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  cardInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  cardInfoText: {
    fontSize: 14,
    color: theme.textSecondary,
    marginLeft: 4,
  },
  viewDetailsButton: {
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: theme.primary,
    alignSelf: 'center',
    width: 160,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: 4,
    paddingHorizontal: 12,
  },
  modalOrg: {
    fontSize: 16,
    color: theme.textSecondary,
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  modalDesc: {
    fontSize: 16,
    color: theme.text,
    marginBottom: 10,
    paddingHorizontal: 12,
  },
  applyButton: {
    marginTop: 10,
    borderRadius: 8,
    backgroundColor: theme.primary,
    alignSelf: 'center',
    width: 160,
  },
  backButton: {
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.primary,
    alignSelf: 'center',
    width: 160,
  },
  validationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: theme.error,
  },
  validationText: {
    color: theme.error,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  searchButtonSecondary: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 4,
    backgroundColor: '#2563EB',
    elevation: 4,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
  },
  loadingText: {
    marginLeft: 12,
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  categoryButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  resultsList: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  resultsListContent: {
    paddingBottom: 32,
    paddingTop: 8,
  },
  // 4. Update dropdownCardFixed style for higher zIndex and elevation
  dropdownCardFixed: {
    position: 'absolute',
    top: 64,
    left: 0,
    right: 0,
    zIndex: 9999,
    borderRadius: 16,
    elevation: 16,
    backgroundColor: theme.card,
    maxHeight: 240,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
  },
});

export default SearchScreen; 