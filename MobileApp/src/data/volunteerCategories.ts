export interface VolunteerCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  bgColor: string;
}

export const VOLUNTEER_CATEGORIES: VolunteerCategory[] = [
  {
    id: 'environmental',
    name: 'Environmental',
    icon: 'leaf',
    color: '#059669',
    bgColor: '#D1FAE5',
  },
  {
    id: 'education',
    name: 'Education',
    icon: 'book-open',
    color: '#DC2626',
    bgColor: '#FEE2E2',
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    icon: 'medical-bag',
    color: '#2563EB',
    bgColor: '#DBEAFE',
  },
  {
    id: 'community',
    name: 'Community Service',
    icon: 'account-group',
    color: '#7C3AED',
    bgColor: '#EDE9FE',
  },
  {
    id: 'animal',
    name: 'Animal Care',
    icon: 'paw',
    color: '#EA580C',
    bgColor: '#FED7AA',
  },
  {
    id: 'food',
    name: 'Food Services',
    icon: 'food',
    color: '#CA8A04',
    bgColor: '#FEF3C7',
  },
  {
    id: 'senior',
    name: 'Senior Care',
    icon: 'account-heart',
    color: '#BE185D',
    bgColor: '#FCE7F3',
  },
  {
    id: 'youth',
    name: 'Youth Programs',
    icon: 'school',
    color: '#0891B2',
    bgColor: '#CFFAFE',
  },
  {
    id: 'disaster',
    name: 'Disaster Relief',
    icon: 'shield-check',
    color: '#DC2626',
    bgColor: '#FEE2E2',
  },
  {
    id: 'arts',
    name: 'Arts & Culture',
    icon: 'palette',
    color: '#7C2D12',
    bgColor: '#FED7AA',
  },
];