import * as Location from 'expo-location';

export const startLocationTracking = async (onLocationUpdate) => {
  let { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    console.error('Permission to access location was denied');
    return null;
  }

  const subscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.BestForNavigation,
      timeInterval: 5000, 
      distanceInterval: 10, 
    },
    (location) => {
      onLocationUpdate(location.coords);
    }
  );

  return subscription;
};

export const stopLocationTracking = (subscription) => {
  if (subscription) {
    subscription.remove();
  }
};