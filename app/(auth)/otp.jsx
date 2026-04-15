import apiClient from '../../api/client'; 
import { saveToken } from '../../utils/storage';
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Animated
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/color';

export default function OtpScreen() {
  const router = useRouter();
  const { phone, role } = useLocalSearchParams(); // Pichli screen se data aaya
  
  // State
  const [otp, setOtp] = useState(['', '', '', '']); // 4-digit OTP
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  // Refs for auto-focus & animations
  const inputRefs = useRef([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Timer Logic
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  // Handle Box typing
  const handleOtpChange = (value, index) => {
    const cleaned = value.replace(/[^0-9]/g, '');
    if (cleaned.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = cleaned;
      setOtp(newOtp);
      // Move to next box
      if (cleaned && index < 3) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  // Handle Backspace
  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Shake Animation on wrong OTP
  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };


const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 4) return;

    setLoading(true);

    try {
      const res = await apiClient.post('/auth/verify-otp', { 
        mobile: phone, 
        otp: otpString, 
        role: role 
      });

      if (res.data.success) {
        await saveToken(res.data.token);
        console.log("✅ Token securely saved!");
        router.replace(`(${role})/dashboard`);
      }
    } catch (error) {
      // ❌ GALTI YAHAN THI: 
      // inputRefs.current.focus() likha hoga shayad
      
      // ✅ SAHI CODE YEH HAI:
      triggerShake(); 
      setOtp(['', '', '', '']); 
      
      // Pehle check karo ki ref exist karta hai, phir 0th index ko focus karo
      if (inputRefs.current && inputRefs.current) {
  inputRefs.current[0]?.focus();
}
      
      console.log("❌ OTP Verification failed or Redirect error");
    } finally {
      setLoading(false);
    }
  };
  
  const handleResend = () => {
    if (canResend) {
      setTimer(30);
      setCanResend(false);
      setOtp(['', '', '', '']);
      inputRefs.current?.focus();
      // router.replace('/(tabs)/dashboard');
    }
  };

  const isValid = otp.every((digit) => digit !== '');

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      
      <View style={styles.headerSection}>
         <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.textMain} />
         </TouchableOpacity>
         
         <View style={styles.titleContainer}>
            <View style={styles.iconBg}><Ionicons name="shield-checkmark" size={28} color={Colors.cardBg} /></View>
            <Text style={styles.title}>Verify OTP</Text>
            <Text style={styles.subtitle}>Enter the 4-digit code sent to</Text>
            <Text style={styles.phoneText}>+91 {phone || 'XXXXX XXXXX'}</Text>
         </View>
      </View>

      {/* Wrapping the form in Animated.View for Shake effect */}
      <Animated.View style={[styles.formSection, { transform: [{ translateX: shakeAnim }] }]}>
        
        <Text style={styles.label}>Enter OTP Code</Text>
        
        {/* OTP Boxes */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputRefs.current[index] = ref)}
              style={[styles.otpBox, digit ? styles.otpBoxActive : {}]}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              selectTextOnFocus
            />
          ))}
        </View>

        {/* Timer / Resend */}
        <View style={styles.resendContainer}>
          {!canResend ? (
            <Text style={styles.timerText}>Resend code in <Text style={{color: Colors.primary, fontWeight: 'bold'}}>{timer}s</Text></Text>
          ) : (
            <TouchableOpacity onPress={handleResend} style={{ flexDirection: 'row', alignItems: 'center' }}>
               <Ionicons name="refresh" size={16} color={Colors.primary} />
               <Text style={styles.resendText}> Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity 
           style={[styles.submitBtn, !isValid ? styles.submitBtnDisabled : {}]} 
           onPress={handleVerify} 
           disabled={!isValid || loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.cardBg} />
          ) : (
             <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="checkmark-circle" size={20} color={Colors.cardBg} style={{ marginRight: 8 }} />
                <Text style={styles.submitBtnText}>Verify & Proceed</Text>
             </View>
          )}
        </TouchableOpacity>

      </Animated.View>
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
  phoneText: { fontSize: 16, fontWeight: 'bold', color: Colors.primary, marginTop: 5 },
  
  formSection: { flex: 1, backgroundColor: Colors.cardBg, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, elevation: 10 },
  
  label: { fontSize: 16, fontWeight: '600', color: Colors.textMain, textAlign: 'center', marginBottom: 20 },
  
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30, paddingHorizontal: 10 },
  otpBox: { width: 60, height: 65, borderWidth: 2, borderColor: Colors.border, borderRadius: 15, fontSize: 24, fontWeight: 'bold', textAlign: 'center', backgroundColor: Colors.background, color: Colors.textMain },
  otpBoxActive: { borderColor: Colors.primary, backgroundColor: Colors.cardBg }, // Active box style

  resendContainer: { alignItems: 'center', marginBottom: 30 },
  timerText: { fontSize: 14, color: Colors.textMuted },
  resendText: { fontSize: 15, fontWeight: 'bold', color: Colors.primary },

  submitBtn: { backgroundColor: Colors.primary, height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', elevation: 3 },
  submitBtnDisabled: { backgroundColor: Colors.textMuted, elevation: 0 },
  submitBtnText: { color: Colors.cardBg, fontWeight: 'bold', fontSize: 18 }
});

// router.replace(`/${role}/dashboard`);