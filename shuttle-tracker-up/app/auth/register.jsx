import React, { useState, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';

// In a multi-file setup, you would import the context like this:
// import { AppContext } from './AppContext'; 

// NOTE: This is a standalone representation. In the provided App.js,
// this component directly uses the context from the same file.

export default function RegisterScreen({ setScreen, register }) {
  // The 'register' and 'setScreen' functions would be passed as props
  // or consumed from a context.
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('volunteer'); // Default role

  const handleRegister = () => {
    if (!username || !password) {
        Alert.alert('Error', 'Username and password cannot be empty.');
        return;
    }
    try {
      // The 'register' function would be defined in your main App or context
      register(username, password, role);
      Alert.alert('Success', 'Registration successful! Please log in.');
      setScreen('login');
    } catch (error) {
      Alert.alert('Registration Failed', error.message);
    }
  };

  return (
    <View style={styles.authContainer}>
      <Text style={styles.title}>Create Account</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor="#888"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <View style={styles.roleSelector}>
        <TouchableOpacity 
            style={[styles.roleButton, role === 'volunteer' && styles.roleButtonActive]} 
            onPress={() => setRole('volunteer')}>
          <Text style={[styles.roleText, role === 'volunteer' && styles.roleTextActive]}>I'm a Volunteer</Text>
        </TouchableOpacity>
        <TouchableOpacity 
            style={[styles.roleButton, role === 'driver' && styles.roleButtonActive]} 
            onPress={() => setRole('driver')}>
          <Text style={[styles.roleText, role === 'driver' && styles.roleTextActive]}>I'm a Driver</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setScreen('login')}>
        <Text style={styles.switchText}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

// In a real multi-file project, you might share styles from a central file.
const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 40,
  },
  input: {
    height: 50,
    backgroundColor: '#F0F0F0',
    marginBottom: 15,
    paddingHorizontal: 15,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  switchText: {
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  roleSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  roleButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  roleButtonActive: {
    backgroundColor: '#007AFF',
  },
  roleText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  roleTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
