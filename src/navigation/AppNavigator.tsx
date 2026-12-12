import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AddVisitorScreen from '../screens/AddVisitorScreen';
import VisitorListScreen from '../screens/VisitorListScreen';
import VisitorDetailsScreen from '../screens/VisitorDetailsScreen';
import EditVisitorScreen from '../screens/EditVisitorScreen';

export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  AddVisitor: undefined;
  VisitorList: undefined;
  VisitorDetails: { visitorId: number };
  EditVisitor: { visitorId: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { isAdmin } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {isAdmin ? (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="AddVisitor" component={AddVisitorScreen} options={{ title: 'Add Visitor' }} />
            <Stack.Screen name="VisitorList" component={VisitorListScreen} options={{ title: 'Visitors' }} />
            <Stack.Screen name="VisitorDetails" component={VisitorDetailsScreen} options={{ title: 'Visitor Details' }} />
            <Stack.Screen name="EditVisitor" component={EditVisitorScreen} options={{ title: 'Edit Visitor' }} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}