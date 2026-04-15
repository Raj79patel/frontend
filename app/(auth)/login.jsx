import apiClient from '../../api/client'; 
import { saveToken } from '../../utils/storage';
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView // 👈 ScrollView import kiya
} from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/color'; 

export default function LoginScreen() {
  const router = useRouter();
  const [role, setRole] = useState('student'); 
  const [enrollment, setEnrollment] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);

  // Student Login (Password based) API Call
  const handleStudentLogin = async () => {
    if (!enrollment || !password) {
      Alert.alert('Error', 'Please enter Enrollment and Password');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login/student', { 
        enrollment, 
        password 
      });
      
      if (res.data.success) {
        await saveToken(res.data.token); 
        router.replace(`(${role})/dashboard`);
      }
    } catch (error) {
      Alert.alert('Login Failed', error.response?.data?.message || 'Server error');
    } finally {
      setLoading(false);
    }
  };

  // Staff / Parent / Admin Login (OTP Request) API Call
  const handleSendOTP = async () => {
    if (mobile.length !== 10) {
      Alert.alert('Invalid', 'Please enter a valid 10-digit mobile number');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/send-otp', { 
        mobile, 
        role 
      });

      if (res.data.success) {
        router.push({
          pathname: '/(auth)/otp',
          params: { phone: mobile, role: role }
        });
      }
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <View style={styles.headerSection}>
         {/* Back Button */}
         <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.textMain} />
         </TouchableOpacity>
         
         <View style={styles.titleContainer}>
            <View style={styles.iconBg}><FontAwesome name="graduation-cap" size={28} color={Colors.cardBg} /></View>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to continue to AI College</Text>
         </View>
      </View>

      <View style={styles.formSection}>
        {/* 🔹 Role Selection Tabs (Ab Scrollable hai taaki 5 tabs fit ho sakein) */}
        <View style={{ marginBottom: 30 }}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.roleContainer}
          >
            {/* 👑 Yahan 'admin' add kar diya gaya hai */}
            {['student', 'parent', 'teacher', 'hod', 'admin'].map((r) => (
              <TouchableOpacity 
                key={r}
                style={[styles.roleBtn, role === r && styles.activeRoleBtn]}
                onPress={() => setRole(r)}
              >
                <Text 
                  style={[
                    styles.roleText, 
                    role === r && styles.activeRoleText
                  ]}
                  numberOfLines={1}
                >
                  {r === 'hod' ? 'HOD' : r.charAt(0).toUpperCase() + r.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Dynamic Form based on Role */}
        {role === 'student' ? (
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Enrollment Number</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="0101CS..."
                placeholderTextColor={Colors.textMuted}
                value={enrollment}
                onChangeText={setEnrollment}
              />
            </View>

            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter password"
                placeholderTextColor={Colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleStudentLogin} disabled={loading}>
              {loading ? <ActivityIndicator color={Colors.cardBg} /> : <Text style={styles.submitBtnText}>Login</Text>}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Registered Mobile Number</Text>
            <View style={[
              styles.inputWrapper, 
              mobile.length === 10 ? { borderColor: Colors.success } : {}
            ]}>
              <Ionicons name="call-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
              <Text style={styles.prefix}>+91</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter 10-digit number"
                placeholderTextColor={Colors.textMuted}
                value={mobile}
                onChangeText={(text) => setMobile(text.replace(/[^0-9]/g, ''))}
                keyboardType="phone-pad"
                maxLength={10}
              />
              {mobile.length === 10 && (
                 <Ionicons name="checkmark-circle" size={20} color={Colors.success} style={{ marginRight: 15 }} />
              )}
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleSendOTP} disabled={loading || mobile.length !== 10}>
              {loading ? (
                <ActivityIndicator color={Colors.cardBg} />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                   <Text style={styles.submitBtnText}>Get OTP</Text>
                   <Ionicons name="arrow-forward" size={20} color={Colors.cardBg} style={{ marginLeft: 8 }} />
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerSection: { padding: 25, paddingTop: 60, paddingBottom: 30 },
  backBtn: { width: 40, height: 40, backgroundColor: Colors.cardBg, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 2, marginBottom: 20 },
  titleContainer: { alignItems: 'flex-start' },
  iconBg: { backgroundColor: Colors.primary, padding: 12, borderRadius: 12, marginBottom: 15 },
  title: { fontSize: 28, fontWeight: 'bold', color: Colors.textMain, marginBottom: 5 },
  subtitle: { fontSize: 15, color: Colors.textMuted },
  
  formSection: { flex: 1, backgroundColor: Colors.cardBg, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, elevation: 10 },
  
  roleContainer: { flexDirection: 'row', backgroundColor: Colors.background, borderRadius: 12, padding: 6 },
  roleBtn: { paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', borderRadius: 10, marginRight: 5 }, // 👈 flex: 1 hata diya taaki scroll ho sake
  activeRoleBtn: { backgroundColor: Colors.primary, elevation: 2 },
  roleText: { color: Colors.textMuted, fontWeight: 'bold', fontSize: 14 },
  activeRoleText: { color: Colors.cardBg },

  inputContainer: { flex: 1 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: Colors.textMain, marginBottom: 8, marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, marginBottom: 20, height: 55 },
  inputIcon: { paddingHorizontal: 15 },
  prefix: { fontSize: 16, fontWeight: 'bold', color: Colors.textMain, marginRight: 5, borderRightWidth: 1, borderRightColor: Colors.border, paddingRight: 10 },
  input: { flex: 1, fontSize: 16, color: Colors.textMain, height: '100%' },
  
  submitBtn: { backgroundColor: Colors.primary, height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10, elevation: 3 },
  submitBtnText: { color: Colors.cardBg, fontWeight: 'bold', fontSize: 18 }
});