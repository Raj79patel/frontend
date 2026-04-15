import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';

// Token Save karne ke liye (Login/OTP ke baad)
export const saveToken = async (token) => {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    console.log("✅ Token securely saved!");
  } catch (error) {
    console.error("Error saving token", error);
  }
};

// Token nikalne ke liye (App open hone par check karne ke liye)
export const getToken = async () => {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error("Error getting token", error);
    return null;
  }
};

// Token delete karne ke liye (Logout ke time)
export const removeToken = async () => {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    console.log("🗑️ Token removed successfully!");
  } catch (error) {
    console.error("Error removing token", error);
  }
};