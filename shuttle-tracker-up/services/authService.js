import * as FileSystem from 'expo-file-system';

const userFileUri = FileSystem.documentDirectory + 'users.json';


const setup = async () => {
  const fileInfo = await FileSystem.getInfoAsync(userFileUri);
  if (!fileInfo.exists) {
    await FileSystem.writeAsStringAsync(userFileUri, JSON.stringify([]));
  }
};

setup();

export const registerUser = async (username, password, role) => {
  const fileContent = await FileSystem.readAsStringAsync(userFileUri);
  const users = JSON.parse(fileContent);

  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    throw new Error('Username already exists');
  }

  const newUser = { id: Date.now(), username, password, role }; 
  users.push(newUser);
  await FileSystem.writeAsStringAsync(userFileUri, JSON.stringify(users, null, 2));
  return newUser;
};

export const loginUser = async (username, password) => {
  const fileContent = await FileSystem.readAsStringAsync(userFileUri);
  const users = JSON.parse(fileContent);

  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    throw new Error('Invalid credentials');
  }
  return user;
};