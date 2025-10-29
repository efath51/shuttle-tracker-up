import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';




const SERVER_URL = 'http://192.168.0.110:3000'; 



const AppContext = createContext();




const LoginScreen = () => {
  const { login, setScreen, isLoading } = useContext(AppContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => login(username, password);
  
  if (isLoading) return <View style={styles.authContainer}><ActivityIndicator size="large" color="#007AFF" /></View>;

  return (
    <View style={styles.authContainer}>
      <Text style={styles.title}>Shuttle Tracker</Text>
      <TextInput style={styles.input} placeholder="Username" value={username} onChangeText={setUsername} autoCapitalize="none" placeholderTextColor="#888" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#888" />
      <TouchableOpacity style={styles.button} onPress={handleLogin}><Text style={styles.buttonText}>Login</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => setScreen('register')}><Text style={styles.switchText}>Don't have an account? Register</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => setScreen('map')}><Text style={styles.switchText}>Continue as Guest</Text></TouchableOpacity>
    </View>
  );
};


const RegisterScreen = () => {
  const { register, setScreen, isLoading } = useContext(AppContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('volunteer');

  const handleRegister = () => {
    if (!username || !password) {
        Alert.alert('Error', 'Username and password cannot be empty.');
        return;
    }
    register(username, password, role);
  };
  
  if (isLoading) return <View style={styles.authContainer}><ActivityIndicator size="large" color="#007AFF" /></View>;

  return (
    <View style={styles.authContainer}>
      <Text style={styles.title}>Create Account</Text>
      <TextInput style={styles.input} placeholder="Username" value={username} onChangeText={setUsername} autoCapitalize="none" placeholderTextColor="#888" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#888" />
      <View style={styles.roleSelector}>
        <TouchableOpacity style={[styles.roleButton, role === 'volunteer' && styles.roleButtonActive]} onPress={() => setRole('volunteer')}><Text style={[styles.roleText, role === 'volunteer' && styles.roleTextActive]}>I'm a Volunteer</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.roleButton, role === 'driver' && styles.roleButtonActive]} onPress={() => setRole('driver')}><Text style={[styles.roleText, role === 'driver' && styles.roleTextActive]}>I'm a Driver</Text></TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.button} onPress={handleRegister}><Text style={styles.buttonText}>Register</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => setScreen('login')}><Text style={styles.switchText}>Already have an account? Login</Text></TouchableOpacity>
    </View>
  );
};


const DriverScreen = () => {
  const { currentUser, logout, shuttleData, updateShuttleData } = useContext(AppContext);
  const [isTracking, setIsTracking] = useState(false);
  const [message, setMessage] = useState('');
  const locationSubscription = useRef(null);

  const startTracking = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Permission to access location was denied.');
      return;
    }
    setIsTracking(true);
    locationSubscription.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 5000, distanceInterval: 10 },
      (location) => {
        const updatedData = {
          ...shuttleData,
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          driverName: currentUser.username,
        };
        updateShuttleData(updatedData); 
      }
    );
  };

  const stopTracking = () => {
    setIsTracking(false);
    if (locationSubscription.current) {
      locationSubscription.current.remove();
    }
  };
  
  const handleToggleTracking = () => isTracking ? stopTracking() : startTracking();

  const handleUpdateMessage = () => {
    const updatedData = { ...shuttleData, message: message || "On the way.", driverName: currentUser.username };
    updateShuttleData(updatedData);
    Alert.alert('Message Sent', 'Your message is now visible on the map.');
  };

  
  useEffect(() => { return () => stopTracking(); }, []);

  return (
    <View style={styles.driverContainer}>
      <Text style={styles.driverWelcome}>Welcome, {currentUser.username}!</Text>
      <TextInput style={[styles.input, styles.messageInput]} placeholder="Update status (e.g., traffic ahead)" placeholderTextColor="#888" value={message} onChangeText={setMessage} />
      <TouchableOpacity style={styles.button} onPress={handleUpdateMessage}><Text style={styles.buttonText}>Send Message</Text></TouchableOpacity>
      <TouchableOpacity style={[styles.button, isTracking ? styles.stopButton : styles.startButton]} onPress={handleToggleTracking}>
        <Text style={styles.buttonText}>{isTracking ? 'Stop Broadcasting' : 'Start Broadcasting'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={logout}><Text style={styles.buttonText}>Logout</Text></TouchableOpacity>
    </View>
  );
};


const MapScreen = () => {
    const { shuttleData, currentUser, logout, setScreen } = useContext(AppContext);
    const mapRef = useRef(null);
    const hasLocation = shuttleData && shuttleData.latitude && shuttleData.longitude;

    
    useEffect(() => {
        if(hasLocation && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: shuttleData.latitude, longitude: shuttleData.longitude,
                latitudeDelta: 0.02, longitudeDelta: 0.02,
            }, 1000);
        }
    }, [shuttleData.latitude, shuttleData.longitude]);

    
    const initialRegion = hasLocation ? {
        latitude: shuttleData.latitude, longitude: shuttleData.longitude,
        latitudeDelta: 0.0922, longitudeDelta: 0.0421,
    } : {
        
        latitude: 23.8103, longitude: 90.4125,
        latitudeDelta: 0.1, longitudeDelta: 0.1,
    };

    return (
        <View style={styles.container}>
            <MapView ref={mapRef} style={styles.map} initialRegion={initialRegion}>
                {hasLocation && (
                    <Marker
                        coordinate={{ latitude: shuttleData.latitude, longitude: shuttleData.longitude }}
                        title={`Driver: ${shuttleData.driverName}`}
                        description={`Last update: ${new Date(shuttleData.timestamp).toLocaleTimeString()}`}
                    >
                        <View style={styles.marker}><Text style={styles.markerText}>🚌</Text></View>
                    </Marker>
                )}
            </MapView>
            
         
            <View style={styles.headerButtons}>
                {currentUser ? (
                    <>
                        {currentUser.role === 'driver' && <TouchableOpacity style={styles.headerButton} onPress={() => setScreen('driver')}><Text style={styles.headerButtonText}>Dashboard</Text></TouchableOpacity>}
                        <TouchableOpacity style={styles.headerButton} onPress={logout}><Text style={styles.headerButtonText}>Logout</Text></TouchableOpacity>
                    </>
                ) : (
                    <TouchableOpacity style={styles.headerButton} onPress={() => setScreen('login')}><Text style={styles.headerButtonText}>Login</Text></TouchableOpacity>
                )}
            </View>
            
       
            <View style={styles.messageBox}>
                <Text style={styles.messageTitle}>{shuttleData.driverName}'s Update:</Text>
                <Text style={styles.messageContent}>{shuttleData.message}</Text>
                <Text style={styles.timestamp}>at {new Date(shuttleData.timestamp).toLocaleTimeString()}</Text>
            </View>
        </View>
    );
};


export default function App() {
  const [screen, setScreen] = useState('login');
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [shuttleData, setShuttleData] = useState({ latitude: null, longitude: null, message: 'Connecting to server...', driverName: 'N/A', timestamp: new Date().toISOString() });
  
  
  useEffect(() => {
    const fetchInitialData = async () => {
        setIsLoading(true);
        try {
            const usersResponse = await fetch(`${SERVER_URL}/users`);
            const usersData = await usersResponse.json();
            setUsers(usersData);
        } catch (error) {
            console.error("Failed to fetch users:", error);
            Alert.alert("Server Error", "Could not connect to the user server. Make sure the server is running and the IP in App.js is correct.");
        } finally {
            setIsLoading(false);
        }
    };
    fetchInitialData();

    const fetchShuttleData = async () => {
      try {
        const response = await fetch(`${SERVER_URL}/shuttle`);
        const data = await response.json();
        setShuttleData(data);
      } catch (error) {
        
        console.log("Could not fetch shuttle data.");
      }
    };
    
    
    const intervalId = setInterval(fetchShuttleData, 5000); 
    
    
    return () => clearInterval(intervalId);
  }, []);

  
  const authContext = {
    currentUser, shuttleData, setScreen, isLoading,
    login: (username, password) => {
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
      if (user) {
        setCurrentUser(user);
        setScreen(user.role === 'driver' ? 'driver' : 'map');
      } else {
        Alert.alert('Login Failed', 'Invalid username or password.');
      }
    },
    register: async (username, password, role) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${SERVER_URL}/users`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: Date.now(), username, password, role }),
            });
            if (!response.ok) throw new Error((await response.json()).message);
            const newUser = await response.json();
            setUsers([...users, newUser]);
            Alert.alert('Success', 'Registration successful! Please log in.');
            setScreen('login');
        } catch (error) {
            Alert.alert('Registration Failed', error.message);
        } finally {
            setIsLoading(false);
        }
    },
    logout: () => {
      setCurrentUser(null);
      setScreen('login');
    },
    updateShuttleData: async (newData) => {
      const updatedDataWithTimestamp = { ...newData, timestamp: new Date().toISOString() };
      setShuttleData(updatedDataWithTimestamp); 
      try {
        await fetch(`${SERVER_URL}/shuttle`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedDataWithTimestamp),
        });
      } catch (error) {
        console.error("Failed to post shuttle update:", error);
        Alert.alert("Error", "Could not send update to the server.");
      }
    },
  };

  
  const renderScreen = () => {
    if (isLoading) return <View style={styles.container}><ActivityIndicator size="large" color="#007AFF" /></View>
    if (screen === 'login') return <LoginScreen />;
    if (screen === 'register') return <RegisterScreen />;
    if (screen === 'map') return <MapScreen />;
    if (screen === 'driver' && currentUser?.role === 'driver') return <DriverScreen />;
    return <MapScreen />; 
  };

  return (
    <AppContext.Provider value={authContext}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
          {renderScreen()}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AppContext.Provider>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', justifyContent: 'center' },
  authContainer: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#FFFFFF' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 40 },
  input: { height: 50, backgroundColor: '#F0F0F0', marginBottom: 15, paddingHorizontal: 15, borderRadius: 10, fontSize: 16, borderWidth: 1, borderColor: '#E0E0E0' },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  switchText: { color: '#007AFF', textAlign: 'center', marginTop: 20, fontSize: 16 },
  roleSelector: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  roleButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, borderWidth: 1, borderColor: '#007AFF' },
  roleButtonActive: { backgroundColor: '#007AFF' },
  roleText: { fontSize: 16, color: '#007AFF', fontWeight: '500' },
  roleTextActive: { color: '#FFFFFF', fontWeight: '700' },
  map: { ...StyleSheet.absoluteFillObject },
  messageBox: { position: 'absolute', bottom: 20, left: 10, right: 10, backgroundColor: 'rgba(255, 255, 255, 0.9)', padding: 15, borderRadius: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5 },
  messageTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  messageContent: { fontSize: 14, marginBottom: 5 },
  timestamp: { fontSize: 12, color: '#8E8E93', textAlign: 'right' },
  marker: { backgroundColor: 'rgba(0, 122, 255, 0.1)', padding: 10, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(0, 122, 255, 0.3)'},
  markerText: { fontSize: 24 },
  driverContainer: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#FFF' },
  driverWelcome: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  messageInput: { height: 80, textAlignVertical: 'top', paddingTop: 15 },
  startButton: { backgroundColor: '#34C759' },
  stopButton: { backgroundColor: '#FF3B30' },
  logoutButton: { backgroundColor: '#8E8E93', marginTop: 20 },
  headerButtons: { position: 'absolute', top: Platform.OS === 'ios' ? 60 : 20, right: 10, flexDirection: 'row' },
  headerButton: { backgroundColor: 'rgba(255,255,255,0.9)', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, marginLeft: 10, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5 },
  headerButtonText: { color: '#007AFF', fontWeight: '600' }
});