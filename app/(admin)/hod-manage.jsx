import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, 
  ActivityIndicator, Alert, SafeAreaView 
} from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/color';
import apiClient from '../../api/client';

export default function ManageHODs() {
  const [hods, setHods] = useState([]);
  const [departments, setDepartments] = useState([]);
  
  // Form State
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Dono APIs ek sath call karenge
      const [hodRes, deptRes] = await Promise.all([
        apiClient.get('/admin/hods'),
        apiClient.get('/admin/departments') // Jo humne pehle banaya tha
      ]);
      
      if (hodRes.data.success) setHods(hodRes.data.data);
      if (deptRes.data.success) setDepartments(deptRes.data.data);
    } catch (error) {
      console.log("Fetch Error:", error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleAddHOD = async () => {
    if (!fullName || mobile.length !== 10 || !selectedBranch) {
      Alert.alert("Incomplete", "Please fill all details and select a branch.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/admin/add-hod', {
        full_name: fullName,
        mobile: mobile,
        branch_id: selectedBranch
      });

      if (res.data.success) {
        Alert.alert("Success! 🎉", "HOD successfully registered.");
        setFullName('');
        setMobile('');
        setSelectedBranch(null);
        fetchData(); // Refresh list
      }
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Failed to add HOD.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 🔹 HEADER */}
      <View style={styles.header}>
         <View style={styles.iconBg}><FontAwesome5 name="user-tie" size={20} color="white" /></View>
         <View>
            <Text style={styles.headerTitle}>HOD Management</Text>
            <Text style={styles.headerSub}>Register & Assign Department Heads</Text>
         </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        
        {/* 🔹 ADD HOD FORM */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Register New HOD</Text>
          
          <Text style={styles.label}>Full Name</Text>
          <View style={styles.inputWrapper}>
             <Ionicons name="person-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
             <TextInput 
                style={styles.input} placeholder="e.g. Dr. Anil Kumar" 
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
          <View style={styles.branchContainer}>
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
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleAddHOD} disabled={loading}>
            {loading ? <ActivityIndicator color="white" /> : (
              <>
                <Ionicons name="add-circle" size={20} color="white" />
                <Text style={styles.submitBtnText}>Assign HOD</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* 🔹 HOD LIST */}
        <Text style={[styles.sectionTitle, { marginTop: 10, marginBottom: 15 }]}>Assigned HODs</Text>
        
        {fetchLoading ? <ActivityIndicator size="large" color={Colors.primary} /> : (
          hods.length === 0 ? (
            <Text style={styles.emptyText}>No HODs registered yet.</Text>
          ) : (
            hods.map((hod) => (
              <View key={hod.id} style={styles.hodCard}>
                <View style={styles.hodAvatar}>
                  <FontAwesome5 name="user-tie" size={18} color={Colors.primary} />
                </View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={styles.hodName}>{hod.full_name}</Text>
                  <Text style={styles.hodMobile}>+91 {hod.mobile}</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{hod.branch_code || 'N/A'}</Text>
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
  iconBg: { backgroundColor: Colors.primary, padding: 12, borderRadius: 10, marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.textMain },
  headerSub: { fontSize: 13, color: Colors.textMuted },
  
  formCard: { backgroundColor: 'white', padding: 20, borderRadius: 15, elevation: 2, marginBottom: 25 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: Colors.textMain, marginBottom: 15 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textMuted, marginBottom: 8, marginLeft: 2 },
  
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, marginBottom: 15, height: 50 },
  inputIcon: { paddingHorizontal: 15 },
  prefix: { fontSize: 15, fontWeight: 'bold', color: Colors.textMain, marginRight: 5, borderRightWidth: 1, borderRightColor: '#E2E8F0', paddingRight: 10 },
  input: { flex: 1, fontSize: 15, color: Colors.textMain },

  branchContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 },
  branchChip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F1F5F9', marginRight: 10, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  activeBranchChip: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  branchText: { fontSize: 13, fontWeight: 'bold', color: Colors.textMuted },
  activeBranchText: { color: 'white' },
  
  submitBtn: { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  submitBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },

  hodCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  hodAvatar: { width: 45, height: 45, backgroundColor: '#E0E7FF', borderRadius: 22.5, alignItems: 'center', justifyContent: 'center' },
  hodName: { fontSize: 15, fontWeight: 'bold', color: Colors.textMain },
  hodMobile: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  badge: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#D97706' },
  emptyText: { textAlign: 'center', color: Colors.textMuted, marginTop: 20 }
});