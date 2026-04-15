import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, 
  ActivityIndicator, Alert, SafeAreaView 
} from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/color';
import apiClient from '../../api/client';
import { useRouter } from 'expo-router';

export default function ManageTeachers() {
  const router = useRouter();

  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  
  // Form State
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  // Smart Back Button Logic
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(admin)/dashboard');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setFetchLoading(true);
    try {
      const [teacherRes, deptRes] = await Promise.all([
        apiClient.get('/admin/teachers'),
        apiClient.get('/admin/departments')
      ]);
      
      if (teacherRes.data.success) setTeachers(teacherRes.data.data);
      if (deptRes.data.success) {
          setDepartments(deptRes.data.data);
          if(deptRes.data.data.length > 0) setSelectedBranch(deptRes.data.data.id);
      }
    } catch (error) {
      console.log("Fetch Error:", error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleAddTeacher = async () => {
    if (!fullName || mobile.length !== 10 || !selectedBranch) {
      Alert.alert("Incomplete", "Please fill all details correctly.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/admin/add-teacher', {
        full_name: fullName,
        mobile: mobile,
        branch_id: selectedBranch
      });

      if (res.data.success) {
        Alert.alert("Success! 🎉", "Teacher registered successfully.");
        setFullName('');
        setMobile('');
        fetchData(); // Refresh the list
      }
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Failed to add Teacher.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 🔹 HEADER WITH SMART BACK BUTTON */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.textMain} />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <View style={styles.iconBg}>
            <FontAwesome5 name="chalkboard-teacher" size={18} color="white" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Faculty Management</Text>
            <Text style={styles.headerSub}>Register & Assign Branches</Text>
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        
        {/* 🔹 ADD TEACHER FORM */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Register New Teacher</Text>
          
          <Text style={styles.label}>Full Name</Text>
          <View style={styles.inputWrapper}>
             <Ionicons name="person-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
             <TextInput 
                style={styles.input} placeholder="e.g. Rakesh Sharma" 
                value={fullName} onChangeText={setFullName}
             />
          </View>

          <Text style={styles.label}>Mobile Number (Login ID)</Text>
          <View style={styles.inputWrapper}>
             <Ionicons name="call-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
             <Text style={styles.prefix}>+91</Text>
             <TextInput 
                style={styles.input} placeholder="10-digit number" 
                keyboardType="phone-pad" maxLength={10}
                value={mobile} onChangeText={(text) => setMobile(text.replace(/[^0-9]/g, ''))}
             />
          </View>

          <Text style={styles.label}>Assign Department</Text>
          {departments.length === 0 ? (
            <Text style={{ color: '#EF4444', marginBottom: 15, fontSize: 13 }}>⚠️ Please add a branch first.</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {departments.map((dept) => (
                <TouchableOpacity 
                  key={dept.id} 
                  style={[styles.branchChip, selectedBranch === dept.id && styles.activeBranchChip]}
                  onPress={() => setSelectedBranch(dept.id)}
                >
                  <Text style={[styles.branchText, selectedBranch === dept.id && styles.activeBranchText]}>
                    {dept.code}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <TouchableOpacity style={styles.submitBtn} onPress={handleAddTeacher} disabled={loading}>
            {loading ? <ActivityIndicator color="white" /> : (
              <>
                <Ionicons name="add-circle" size={20} color="white" />
                <Text style={styles.submitBtnText}>Register Teacher</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* 🔹 TEACHERS LIST */}
        <Text style={[styles.sectionTitle, { marginTop: 10, marginBottom: 15 }]}>Faculty Directory</Text>
        
        {fetchLoading ? <ActivityIndicator size="large" color={Colors.primary} /> : (
          teachers.length === 0 ? (
            <Text style={styles.emptyText}>No teachers registered yet.</Text>
          ) : (
            teachers.map((teacher) => (
              <View key={teacher.id} style={styles.teacherCard}>
                <View style={styles.avatarBg}>
                  <Text style={styles.avatarText}>{teacher.full_name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={styles.teacherName}>{teacher.full_name}</Text>
                  <Text style={styles.teacherMobile}>+91 {teacher.mobile}</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{teacher.branch_code || 'N/A'}</Text>
                </View>
              </View>
            ))
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 20, paddingTop: 50, elevation: 2 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  headerContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconBg: { backgroundColor: Colors.primary, padding: 10, borderRadius: 10, marginRight: 12 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.textMain },
  headerSub: { fontSize: 13, color: Colors.textMuted },
  
  formCard: { backgroundColor: 'white', padding: 20, borderRadius: 15, elevation: 2, marginBottom: 25 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: Colors.textMain, marginBottom: 15 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textMuted, marginBottom: 8, marginLeft: 2 },
  
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, marginBottom: 15, height: 50 },
  inputIcon: { paddingHorizontal: 15 },
  prefix: { fontSize: 15, fontWeight: 'bold', color: Colors.textMain, marginRight: 5, borderRightWidth: 1, borderRightColor: '#E2E8F0', paddingRight: 10 },
  input: { flex: 1, fontSize: 15, color: Colors.textMain },

  branchChip: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 25, backgroundColor: '#F1F5F9', marginRight: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  activeBranchChip: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  branchText: { fontSize: 14, fontWeight: 'bold', color: Colors.textMuted },
  activeBranchText: { color: 'white' },
  
  submitBtn: { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  submitBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },

  teacherCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  avatarBg: { width: 45, height: 45, backgroundColor: '#E0E7FF', borderRadius: 22.5, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: 'bold', color: Colors.primary },
  teacherName: { fontSize: 15, fontWeight: 'bold', color: Colors.textMain },
  teacherMobile: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  badge: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#D97706' },
  emptyText: { textAlign: 'center', color: Colors.textMuted, marginTop: 20 }
});