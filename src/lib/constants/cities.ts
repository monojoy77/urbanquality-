export interface CityPreset {
  name: string;
  country: string;
  state?: string;
  latitude: number;
  longitude: number;
  isPopular?: boolean;
}

export const POPULAR_CITIES: CityPreset[] = [
  {
    name: 'New Delhi',
    country: 'India',
    state: 'Delhi',
    latitude: 28.6139,
    longitude: 77.2090,
    isPopular: true,
  },
  {
    name: 'Mumbai',
    country: 'India',
    state: 'Maharashtra',
    latitude: 19.0760,
    longitude: 72.8777,
    isPopular: true,
  },
  {
    name: 'Bengaluru',
    country: 'India',
    state: 'Karnataka',
    latitude: 12.9716,
    longitude: 77.5946,
    isPopular: true,
  },
  {
    name: 'Kolkata',
    country: 'India',
    state: 'West Bengal',
    latitude: 22.5726,
    longitude: 88.3639,
    isPopular: true,
  },
  {
    name: 'London',
    country: 'United Kingdom',
    latitude: 51.5074,
    longitude: -0.1278,
    isPopular: true,
  },
  {
    name: 'New York',
    country: 'United States',
    state: 'NY',
    latitude: 40.7128,
    longitude: -74.0060,
    isPopular: true,
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    isPopular: true,
  },
  {
    name: 'Beijing',
    country: 'China',
    latitude: 39.9042,
    longitude: 116.4074,
    isPopular: true,
  },
];
