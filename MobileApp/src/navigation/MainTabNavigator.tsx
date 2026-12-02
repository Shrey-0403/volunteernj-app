import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DashboardScreen from '../screens/DashboardScreen';
import HoursScreen from '../screens/HoursScreen';
import MeScreen from '../screens/MeScreen';
import SearchScreen from '../screens/SearchScreen';
import StatewideScreen from '../screens/StatewideScreen';
import { useAppTheme } from '../contexts/ThemeContext';

const Tab = createBottomTabNavigator();

const MainTabNavigator: React.FC = () => {
  const { theme, isDark } = useAppTheme();
  
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: { 
          backgroundColor: theme.card, 
          borderTopWidth: 1, 
          borderTopColor: theme.border,
          elevation: isDark ? 8 : 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 8,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName = '';
          if (route.name === 'Search') iconName = 'magnify';
          else if (route.name === 'Home') iconName = 'view-dashboard';
          else if (route.name === 'Statewide') iconName = 'map-marker-multiple';
          else if (route.name === 'Hours') iconName = 'clock-outline';
          else if (route.name === 'Me') iconName = 'account-circle';
          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Statewide" component={StatewideScreen} />
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Hours" component={HoursScreen} />
      <Tab.Screen name="Me" component={MeScreen} />
    </Tab.Navigator>
  );
};

export default MainTabNavigator; 