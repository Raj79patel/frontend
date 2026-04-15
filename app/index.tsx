import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity
} from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { Colors } from '../constants/color';
import { Video } from 'expo-av';
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>

      {/* 🔹 HEADER */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logoIconBg}>
            <FontAwesome name="graduation-cap" size={20} color="#fff" />
          </View>
          <Text style={styles.logoText}>AI College</Text>
        </View>

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => router.push('../(auth)/login')}
        >
          <Text style={styles.loginBtnText}>Login</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* 🔥 HERO SECTION */}
        <View style={styles.heroContainer}>
          <Video
            source={require('../assets/video/collageVideo.mp4')}
            style={styles.heroImage}
            resizeMode="cover"
            shouldPlay
            isLooping
            isMuted
          />

          <View style={styles.overlay} />

          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>Transforming Education 🚀</Text>
            <Text style={styles.heroSubtitle}>
              AI powered system for students, teachers & parents
            </Text>

            <TouchableOpacity
              style={styles.getStartedBtn}
              onPress={() => router.push('../(auth)/login')}
            >
              <Text style={styles.getStartedText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 🔹 ROLES SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👥 Who Can Use?</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { name: 'Student', icon: 'user' },
              { name: 'Teacher', icon: 'book' },
              { name: 'HOD', icon: 'brain' },
              { name: 'Admin', icon: 'shield' },
              { name: 'Parent', icon: 'users' }
            ].map((item, index) => (
              <View key={index} style={styles.roleCard}>
                <FontAwesome name={item.icon} size={20} color={Colors.primary} />
                <Text style={styles.roleText}>{item.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* 🔹 FEATURES */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ Features</Text>

          <View style={styles.featureCard}>
            <Text style={styles.featureText}>📊 Smart Dashboard</Text>
            <Text style={styles.featureText}>💬 Real-time Chat</Text>
            <Text style={styles.featureText}>📅 Attendance Tracking</Text>
            <Text style={styles.featureText}>🤖 AI Insights</Text>
          </View>
        </View>

        {/* 🔹 COURSES */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📚 Courses</Text>

          <View style={styles.courseCard}>
            <FontAwesome name="laptop" size={20} color={Colors.primary} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.courseName}>B.Tech (CSE)</Text>
              <Text style={styles.courseDetail}>AI, ML & Web Dev</Text>
            </View>
          </View>

          <View style={styles.courseCard}>
            <FontAwesome name="cloud" size={20} color={Colors.primary} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.courseName}>B.Tech (IT)</Text>
              <Text style={styles.courseDetail}>Cloud & Security</Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: Colors.background
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#fff'
  },

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },

  logoIconBg: {
    backgroundColor: Colors.primary,
    padding: 8,
    borderRadius: 8,
    marginRight: 10
  },

  logoText: {
    fontSize: 20,
    fontWeight: 'bold'
  },

  loginBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8
  },

  loginBtnText: {
    color: '#fff',
    fontWeight: 'bold'
  },

  /* 🔥 HERO */
  heroContainer: {
    height: 250,
    position: 'relative'
  },

  heroImage: {
    width: '100%',
    height: '100%'
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)'
  },

  heroContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20
  },

  heroTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold'
  },

  heroSubtitle: {
    color: '#ddd',
    fontSize: 14,
    marginTop: 5,
    marginBottom: 10
  },

  getStartedBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start'
  },

  getStartedText: {
    color: '#fff',
    fontWeight: 'bold'
  },

  /* SECTIONS */
  section: {
    padding: 20
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15
  },

  /* ROLES */
  roleCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginRight: 10,
    alignItems: 'center',
    elevation: 2
  },

  roleText: {
    marginTop: 5,
    fontSize: 12
  },

  /* FEATURES */
  featureCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10
  },

  featureText: {
    marginBottom: 8
  },

  /* COURSES */
  courseCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center'
  },

  courseName: {
    fontWeight: 'bold'
  },

  courseDetail: {
    fontSize: 12,
    color: 'gray'
  }
});