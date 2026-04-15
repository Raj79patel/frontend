import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/color';
import { removeToken } from '../../utils/storage'; // 👈 IMPORT ADD KIYA

export default function AdminDashboard() {
  const router = useRouter();

  // Dashboard Cards ka Data
  const features = [
    { id: 1, title: 'Manage Branches', icon: 'building', route: '/(admin)/departments', desc: 'Add CSE, IT, ME etc.' },
    { id: 2, title: 'HOD Management', icon: 'user-tie', route: '/(admin)/hod-manage', desc: 'Register & Assign HODs' },
    { id: 3, title: 'Faculty & Teachers', icon: 'chalkboard-teacher', route: '/(admin)/teachers', desc: 'Register Staff' },
    { id: 4, title: 'Subjects & Semesters', icon: 'book', route: '/(admin)/subjects', desc: 'Manage Curriculum' },
    { id: 5, title: 'All Students', icon: 'users', route: '/(admin)/students', desc: 'View Student Directory' },
  ];

  // 🔴 LOGOUT FUNCTION
  const handleLogout = () => {
    Alert.alert(
      "Confirm Logout",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: "destructive",
          onPress: async () => {
            await removeToken(); // Storage se token htao
            router.replace('/'); // Wapas Welcome screen par bhejo
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 🔹 HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome, Principal! 👑</Text>
          <Text style={styles.subtitle}>AI College Admin Panel</Text>
        </View>
        
        {/* 🔹 PROFILE & LOGOUT BUTTONS */}
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.profileBtn}>
            <FontAwesome5 name="user-circle" size={26} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <MaterialIcons name="logout" size={24} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        
        {/* 🔹 QUICK STATS */}
        <View style={styles.statsContainer}>
           <View style={styles.statBox}>
              <Text style={styles.statNum}>12</Text>
              <Text style={styles.statText}>Branches</Text>
           </View>
           <View style={styles.statBox}>
              <Text style={styles.statNum}>45</Text>
              <Text style={styles.statText}>Teachers</Text>
           </View>
           <View style={styles.statBox}>
              <Text style={styles.statNum}>1.2k</Text>
              <Text style={styles.statText}>Students</Text>
           </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>

        {/* 🔹 FEATURES GRID */}
        <View style={styles.grid}>
          {features.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.card}
              onPress={() => router.push(item.route)}
            >
              <View style={styles.iconBg}>
                <FontAwesome5 name={item.icon} size={24} color={Colors.primary} />
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDesc}>{item.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: 20, paddingTop: 50, elevation: 2 },
  greeting: { fontSize: 22, fontWeight: 'bold', color: Colors.textMain },
  subtitle: { fontSize: 14, color: Colors.textMuted, marginTop: 2 },
  
  headerActions: { flexDirection: 'row', alignItems: 'center' }, // Naya style
  profileBtn: { padding: 8 },
  logoutBtn: { padding: 8, marginLeft: 5, backgroundColor: '#FEE2E2', borderRadius: 8 }, // Lal background jaisa warning hota hai
  
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  statBox: { flex: 1, backgroundColor: Colors.primary, padding: 15, borderRadius: 15, alignItems: 'center', marginHorizontal: 5, elevation: 3 },
  statNum: { fontSize: 22, fontWeight: 'bold', color: 'white' },
  statText: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.textMain, marginBottom: 15, marginLeft: 5 },
  
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', backgroundColor: 'white', padding: 20, borderRadius: 15, marginBottom: 15, alignItems: 'center', elevation: 2 },
  iconBg: { backgroundColor: '#E0E7FF', width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: Colors.textMain, textAlign: 'center' },
  cardDesc: { fontSize: 11, color: Colors.textMuted, textAlign: 'center', marginTop: 5 }
});