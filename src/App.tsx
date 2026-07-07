import React from 'react';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider } from 'react-native-paper';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { getTheme } from './theme';

// Auth Screens
import WelcomeScreen from './screens/WelcomeScreen';
import LoginScreen from './screens/LoginScreen';
import MemberRegistrationScreen from './screens/MemberRegistrationScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';

// Shared Screens
import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';
import AttendanceScreen from './screens/AttendanceScreen';
import EventsScreen from './screens/EventsScreen';
import FundScreen from './screens/FundScreen';
import AnnouncementsScreen from './screens/AnnouncementsScreen';
import NotificationsScreen from './screens/NotificationsScreen';

// Admin Screens
import AdminDashboardScreen from './screens/DashboardScreen';
import MembersScreen from './screens/MembersScreen';
import RepresentativeManagementScreen from './screens/RepresentativeManagementScreen';
import ApprovalsScreen from './screens/ApprovalsScreen';
import ReportsAnalyticsScreen from './screens/ReportsAnalyticsScreen';
import ChurchManagementScreen from './screens/ChurchManagementScreen';
import MemberAssignmentScreen from './screens/MemberAssignmentScreen';
import AdminSupportRequestsScreen from './screens/AdminSupportRequestsScreen';

// Representative Screens
import RepresentativeDashboardScreen from './screens/RepresentativeDashboardScreen';
import ChurchProgramsScreen from './screens/ChurchProgramsScreen';
import PrayerMeetingsScreen from './screens/PrayerMeetingsScreen';
import SupportRequestScreen from './screens/SupportRequestScreen';

// Member Screens
import MemberDashboardScreen from './screens/MemberDashboardScreen';
import PrayerRequestsScreen from './screens/PrayerRequestsScreen';
import DigitalMemberCardScreen from './screens/DigitalMemberCardScreen';
import DonationHistoryScreen from './screens/DonationHistoryScreen';


const Stack = createNativeStackNavigator();

const AuthStack = () => (
  <Stack.Navigator key="auth" initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="RegisterMember" component={MemberRegistrationScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

const AdminStack = () => (
  <Stack.Navigator key="admin" screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
    <Stack.Screen name="Members" component={MembersScreen} />
    <Stack.Screen name="Representatives" component={RepresentativeManagementScreen} />
    <Stack.Screen name="Approvals" component={ApprovalsScreen} />
    <Stack.Screen name="Attendance" component={AttendanceScreen} />
    <Stack.Screen name="Events" component={EventsScreen} />
    <Stack.Screen name="Reports" component={ReportsAnalyticsScreen} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="Churches" component={ChurchManagementScreen} />
    <Stack.Screen name="MemberAssignment" component={MemberAssignmentScreen} />
    <Stack.Screen name="SupportRequests" component={AdminSupportRequestsScreen} />
    <Stack.Screen name="Fund" component={FundScreen} />
    <Stack.Screen name="Announcements" component={AnnouncementsScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="DonationHistory" component={DonationHistoryScreen} />
  </Stack.Navigator>
);

const RepresentativeStack = () => (
  <Stack.Navigator key="representative" screenOptions={{ headerShown: false }}>
    <Stack.Screen name="RepresentativeDashboard" component={RepresentativeDashboardScreen} />
    <Stack.Screen name="ChurchPrograms" component={ChurchProgramsScreen} />
    <Stack.Screen name="Announcements" component={AnnouncementsScreen} />
    <Stack.Screen name="PrayerMeetings" component={PrayerMeetingsScreen} />
    <Stack.Screen name="Events" component={EventsScreen} />
    <Stack.Screen name="ChurchMembers" component={MembersScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="SupportRequest" component={SupportRequestScreen} />
    <Stack.Screen name="Fund" component={FundScreen} />
    <Stack.Screen name="DonationHistory" component={DonationHistoryScreen} />
    <Stack.Screen name="Attendance" component={AttendanceScreen} />
  </Stack.Navigator>
);

const MemberStack = () => (
  <Stack.Navigator key="member" screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MemberDashboard" component={MemberDashboardScreen} />
    <Stack.Screen name="Attendance" component={AttendanceScreen} />
    <Stack.Screen name="Events" component={EventsScreen} />
    <Stack.Screen name="PrayerRequests" component={PrayerRequestsScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="DigitalMemberCard" component={DigitalMemberCardScreen} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="Members" component={MembersScreen} />
    <Stack.Screen name="Fund" component={FundScreen} />
    <Stack.Screen name="DonationHistory" component={DonationHistoryScreen} />
    <Stack.Screen name="Announcements" component={AnnouncementsScreen} />
  </Stack.Navigator>
);

const ProtectedNavigator = () => {
  const { isAuthenticated, isHydrated, currentSession } = useAuth();
  const isDark = useColorScheme() === 'dark';

  if (!isHydrated) {
    return null;
  }

  const key = currentSession?.role ?? 'auth';

  return (
    <NavigationContainer key={key} theme={isDark ? DarkTheme : DefaultTheme}>
      {!isAuthenticated ? (
        <AuthStack />
      ) : currentSession?.role === 'admin' ? (
        <AdminStack />
      ) : currentSession?.role === 'representative' ? (
        <RepresentativeStack />
      ) : (
        <MemberStack />
      )}
    </NavigationContainer>
  );
};

const App = () => {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <AuthProvider>
          <StoreProvider>
            <ProtectedNavigator />
          </StoreProvider>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
};

export default App;
