import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/color';
import apiClient from '../../api/client';
import { useRouter } from 'expo-router';

export default function ManageSubjects() {
  const router = useRouter();

  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState(1);

  const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [credits, setCredits] = useState('4');

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (selectedBranch) {
      fetchSubjects();
    }
  }, [selectedBranch, selectedSemester]);

  const handleBack = () => {
    try {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/(admin)/dashboard');
      }
    } catch (error) {
      router.replace('/(admin)/dashboard');
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await apiClient.get('/admin/departments');

      if (res?.data?.success && res?.data?.data?.length > 0) {
        setDepartments(res.data.data);

        // FIXED: first item id
        setSelectedBranch(res.data.data[0].id);
      } else {
        setDepartments([]);
      }
    } catch (error) {
      console.log('Dept Error:', error);
      setDepartments([]);
    }
  };

  const fetchSubjects = async () => {
    setFetchLoading(true);

    try {
      const res = await apiClient.get(
        `/admin/subjects/${selectedBranch}/${selectedSemester}`
      );

      if (res?.data?.success) {
        setSubjects(res.data.data || []);
      } else {
        setSubjects([]);
      }
    } catch (error) {
      console.log('Subject Error:', error);
      setSubjects([]);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleAddSubject = async () => {
    if (!subName.trim() || !subCode.trim() || !credits.trim()) {
      Alert.alert('Incomplete', 'Please fill all fields');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: subName.trim(),
        code: subCode.trim().toUpperCase(),
        credits: parseInt(credits, 10),
        semester: selectedSemester,
        branch_id: selectedBranch,
      };

      const res = await apiClient.post('/admin/add-subject', payload);

      if (res?.data?.success) {
        Alert.alert('Success 🎉', 'Subject Added Successfully');

        setSubName('');
        setSubCode('');
        setCredits('4');

        fetchSubjects();
      } else {
        Alert.alert('Error', 'Failed to add subject');
      }
    } catch (error) {
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to add subject'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={Colors.textMain}
          />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <View style={styles.iconBg}>
            <FontAwesome5 name="book" size={20} color="white" />
          </View>

          <View>
            <Text style={styles.headerTitle}>Curriculum Builder</Text>
            <Text style={styles.headerSub}>
              Manage Subjects & Semesters
            </Text>
          </View>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>1. Select Branch</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 15 }}
        >
          {departments.map((dept) => (
            <TouchableOpacity
              key={dept.id}
              style={[
                styles.filterChip,
                selectedBranch === dept.id &&
                  styles.activeFilterChip,
              ]}
              onPress={() => setSelectedBranch(dept.id)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedBranch === dept.id &&
                    styles.activeFilterText,
                ]}
              >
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
              style={[
                styles.filterChip,
                selectedSemester === sem &&
                  styles.activeFilterChip,
              ]}
              onPress={() => setSelectedSemester(sem)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedSemester === sem &&
                    styles.activeFilterText,
                ]}
              >
                Sem {sem}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Body */}
      <ScrollView
        contentContainerStyle={{ padding: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {selectedBranch ? (
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>
              Add Subject to Sem {selectedSemester}
            </Text>

            <View style={styles.row}>
              <View style={{ flex: 2, marginRight: 10 }}>
                <Text style={styles.label}>Subject Name</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Data Structures"
                  value={subName}
                  onChangeText={setSubName}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Credits</Text>

                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={credits}
                  onChangeText={setCredits}
                />
              </View>
            </View>

            <Text style={styles.label}>Subject Code</Text>

            <TextInput
              style={styles.input}
              placeholder="CS-301"
              autoCapitalize="characters"
              value={subCode}
              onChangeText={setSubCode}
            />

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleAddSubject}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons
                    name="add-circle"
                    size={20}
                    color="white"
                  />
                  <Text style={styles.submitBtnText}>
                    Add Subject
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.emptyText}>
            Please add a branch first.
          </Text>
        )}

        <Text style={[styles.sectionTitle, { marginTop: 10 }]}>
          Subjects (Sem {selectedSemester})
        </Text>

        {fetchLoading ? (
          <ActivityIndicator
            size="large"
            color={Colors.primary}
          />
        ) : subjects.length === 0 ? (
          <Text style={styles.emptyText}>No subjects found.</Text>
        ) : (
          subjects.map((sub) => (
            <View key={sub.id} style={styles.subCard}>
              <View style={styles.subCodeBadge}>
                <Text style={styles.subCodeText}>
                  {sub.code}
                </Text>
              </View>

              <View style={{ marginLeft: 15, flex: 1 }}>
                <Text style={styles.subName}>{sub.name}</Text>
                <Text style={styles.subCredits}>
                  {sub.credits} Credits
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    paddingTop: 50,
    elevation: 2,
  },

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  iconBg: {
    backgroundColor: Colors.primary,
    padding: 12,
    borderRadius: 10,
    marginRight: 15,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textMain,
  },

  headerSub: {
    fontSize: 13,
    color: Colors.textMuted,
  },

  filterSection: {
    backgroundColor: 'white',
    padding: 15,
    elevation: 1,
  },

  filterLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: Colors.textMuted,
    marginBottom: 8,
  },

  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  activeFilterChip: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  filterText: {
    fontWeight: 'bold',
    color: Colors.textMuted,
  },

  activeFilterText: {
    color: 'white',
  },

  formCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    elevation: 2,
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textMain,
    marginBottom: 15,
  },

  row: {
    flexDirection: 'row',
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textMuted,
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    color: Colors.textMain,
  },

  submitBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
  },

  submitBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },

  subCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 1,
  },

  subCodeBadge: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },

  subCodeText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },

  subName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.textMain,
  },

  subCredits: {
    fontSize: 12,
    color: Colors.textMuted,
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: Colors.textMuted,
  },
});