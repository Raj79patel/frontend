import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, 
  ActivityIndicator, Alert, SafeAreaView 
} from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/color';
import apiClient from '../../api/client';
import { useRouter } from 'expo-router';

export default function ManageStudents() {
  const router = useRouter();

  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  
  // Selection State
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState(1);
 const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

  // Form State
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(admin)/dashboard');
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await apiClient.get('/admin/departments');
      if (res.data.success && res.data.data.length > 0) {
        setDepartments(res.data.data);
        setSelectedBranch(res.data.data[0].id);
      }
    } catch (error) {
      console.log("Fetch Dept Error:", error);
    }
  };

  useEffect(() => {
    if (selectedBranch) fetchStudents();
  }, [selectedBranch, selectedSemester]);

  const fetchStudents = async () => {
    setFetchLoading(true);
    try {
      const res = await apiClient.get(`/admin/students/${selectedBranch}/${selectedSemester}`);
      if (res.data.success) setStudents(res.data.data);
    } catch (error) {
      console.log("Fetch Students Error:", error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleAddStudent = async () => {
    if (!fullName || mobile.length !== 10) {
      Alert.alert("Incomplete", "Please enter valid Name and 10-digit Mobile Number.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/admin/add-student', {
        full_name: fullName,
        mobile: mobile,
        branch_id: selectedBranch,
        current_semester: selectedSemester
      });

      if (res.data.success) {
        Alert.alert(
          "Student Registered 🎉", 
          `Enrollment Number: ${res.data.data.enrollment}\nPassword: student123`
        );
        setFullName('');
        setMobile('');
        fetchStudents(); 
      }
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Failed to add student.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 🔹 HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.textMain} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.iconBg}><FontAwesome5 name="user-graduate" size={18} color="white" /></View>
          <View>
            <Text style={styles.headerTitle}>Student Directory</Text>
            <Text style={styles.headerSub}>Admissions & Records</Text>
          </View>
        </View>
      </View>

      {/* 🔹 FILTERS (Branch & Semester) */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>1. Select Branch</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
          {departments.map((dept) => (
            <TouchableOpacity 
              key={dept.id} 
              style={[styles.filterChip, selectedBranch === dept.id && styles.activeFilterChip]}
              onPress={() => setSelectedBranch(dept.id)}>
              <Text style={[styles.filterText, selectedBranch === dept.id && styles.activeFilterText]}>
                {dept.code}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.filterLabel}>2. Select Semester</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {semesters.map((sem) => (
            <TouchableOpacity 
              key={sem} 
              style={[styles.filterChip, selectedSemester === sem && styles.activeFilterChip]}
              onPress={() => setSelectedSemester(sem)}>
              <Text style={[styles.filterText, selectedSemester === sem && styles.activeFilterText]}>
                Sem {sem}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        
        {/* 🔹 ADD STUDENT FORM */}
        {selectedBranch ? (
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Admit to Sem {selectedSemester}</Text>
            
            <View style={styles.inputWrapper}>
               <Ionicons name="person-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
               <TextInput 
                  style={styles.input} placeholder="Student Full Name" 
                  value={fullName} onChangeText={setFullName}
               />
            </View>

            <View style={styles.inputWrapper}>
               <Ionicons name="call-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
               <Text style={styles.prefix}>+91</Text>
               <TextInput 
                  style={styles.input} placeholder="Mobile Number" 
                  keyboardType="phone-pad" maxLength={10}
                  value={mobile} onChangeText={(text) => setMobile(text.replace(/[^0-9]/g, ''))}
               />
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleAddStudent} disabled={loading}>
              {loading ? <ActivityIndicator color="white" /> : (
                <>
                  <Ionicons name="person-add" size={20} color="white" />
                  <Text style={styles.submitBtnText}>Admit Student</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.emptyText}>Pehle koi branch select kijiye!</Text>
        )}

        {/* 🔹 STUDENT LIST */}
        <Text style={[styles.sectionTitle, { marginTop: 10, marginBottom: 15 }]}>
          Enrolled Students ({students.length})
        </Text>
        
        {fetchLoading ? <ActivityIndicator size="large" color={Colors.primary} /> : (
          students.length === 0 ? (
            <Text style={styles.emptyText}>No students admitted in this batch yet.</Text>
          ) : (
            students.map((student) => (
              <View key={student.id} style={styles.studentCard}>
                <View style={styles.avatarBg}>
                  <FontAwesome5 name="user-graduate" size={16} color={Colors.primary} />
                </View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={styles.studentName}>{student.full_name}</Text>
                  <Text style={styles.studentCode}>{student.enrollment}</Text>
                </View>
                <TouchableOpacity style={styles.actionBtn}>
                  <Ionicons name="ellipsis-vertical" size={20} color={Colors.textMuted} />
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
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  headerContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconBg: { backgroundColor: Colors.primary, padding: 12, borderRadius: 10, marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.textMain },
  headerSub: { fontSize: 13, color: Colors.textMuted },
  
  filterSection: { backgroundColor: 'white', padding: 15, paddingBottom: 5, elevation: 1 },
  filterLabel: { fontSize: 13, fontWeight: 'bold', color: Colors.textMuted, marginBottom: 8 },
  filterChip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F1F5F9', marginRight: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  activeFilterChip: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: 13, fontWeight: 'bold', color: Colors.textMuted },
  activeFilterText: { color: 'white' },

  formCard: { backgroundColor: 'white', padding: 20, borderRadius: 15, elevation: 2, marginBottom: 25 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: Colors.textMain, marginBottom: 15 },
  
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, marginBottom: 15, height: 50 },
  inputIcon: { paddingHorizontal: 15 },
  prefix: { fontSize: 15, fontWeight: 'bold', color: Colors.textMain, marginRight: 5, borderRightWidth: 1, borderRightColor: '#E2E8F0', paddingRight: 10 },
  input: { flex: 1, fontSize: 15, color: Colors.textMain },
  
  submitBtn: { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 10 },
  submitBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16, marginLeft: 8 },

  studentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  avatarBg: { width: 45, height: 45, backgroundColor: '#E0E7FF', borderRadius: 22.5, alignItems: 'center', justifyContent: 'center' },
  studentName: { fontSize: 15, fontWeight: 'bold', color: Colors.textMain },
  studentCode: { fontSize: 13, color: Colors.textMuted, marginTop: 2, fontWeight: '600' },
  actionBtn: { padding: 5 },
  emptyText: { textAlign: 'center', color: Colors.textMuted, marginTop: 20 }
});