import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, 
  ActivityIndicator, Alert, SafeAreaView 
} from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/color';
import apiClient from '../../api/client';

export default function ManageDepartments() {
  const [departments, setDepartments] = useState([]);
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await apiClient.get('/admin/departments');
      if (res.data.success) {
        setDepartments(res.data.data);
      }
    } catch (error) {
      console.log("Fetch Error:", error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleAddDepartment = async () => {
    if (!deptName || !deptCode) {
      Alert.alert("Incomplete", "Please enter both Department Name and Code.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/admin/add-department', {
        name: deptName,
        code: deptCode
      });

      if (res.data.success) {
        Alert.alert("Success! 🎉", "New department has been added.");
        setDeptName('');
        setDeptCode('');
        fetchDepartments(); // Refresh the list
      }
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Failed to add department.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 🔹 HEADER */}
      <View style={styles.header}>
         <View style={styles.iconBg}><FontAwesome5 name="building" size={20} color="white" /></View>
         <View>
            <Text style={styles.headerTitle}>Manage Departments</Text>
            <Text style={styles.headerSub}>Add and view academic branches</Text>
         </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        
        {/* 🔹 ADD NEW DEPARTMENT FORM */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Add New Branch</Text>
          
          <Text style={styles.label}>Department Name</Text>
          <TextInput 
            style={styles.input} 
            placeholder="e.g. Computer Science Engineering" 
            value={deptName}
            onChangeText={setDeptName}
          />

          <Text style={styles.label}>Branch Code</Text>
          <TextInput 
            style={styles.input} 
            placeholder="e.g. CSE" 
            autoCapitalize="characters"
            maxLength={10}
            value={deptCode}
            onChangeText={setDeptCode}
          />

          <TouchableOpacity 
            style={styles.submitBtn} 
            onPress={handleAddDepartment}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="white" /> : (
              <>
                <Ionicons name="add-circle" size={20} color="white" />
                <Text style={styles.submitBtnText}>Create Department</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* 🔹 EXISTING DEPARTMENTS LIST */}
        <Text style={[styles.sectionTitle, { marginTop: 10, marginBottom: 15 }]}>Existing Branches</Text>
        
        {fetchLoading ? <ActivityIndicator size="large" color={Colors.primary} /> : (
          departments.length === 0 ? (
            <Text style={styles.emptyText}>No departments added yet.</Text>
          ) : (
            departments.map((dept) => (
              <View key={dept.id} style={styles.deptCard}>
                <View style={styles.deptAvatar}>
                  <Text style={styles.avatarText}>{dept.code.substring(0, 2)}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={styles.deptName}>{dept.name}</Text>
                  <Text style={styles.deptCode}>Code: {dept.code}</Text>
                </View>
                <TouchableOpacity style={styles.editBtn}>
                  <FontAwesome5 name="edit" size={14} color={Colors.textMuted} />
                </TouchableOpacity>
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
  label: { fontSize: 13, fontWeight: '600', color: Colors.textMuted, marginBottom: 8 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', padding: 15, borderRadius: 10, fontSize: 15, marginBottom: 15, color: Colors.textMain },
  
  submitBtn: { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10, marginTop: 5 },
  submitBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },

  deptCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  deptAvatar: { width: 45, height: 45, backgroundColor: '#E0E7FF', borderRadius: 22.5, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: Colors.primary, fontWeight: 'bold', fontSize: 16 },
  deptName: { fontSize: 15, fontWeight: 'bold', color: Colors.textMain },
  deptCode: { fontSize: 13, color: '#64748B', marginTop: 2 },
  editBtn: { padding: 10 },
  emptyText: { textAlign: 'center', color: Colors.textMuted, marginTop: 20 }
});