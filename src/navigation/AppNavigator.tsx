import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { LayoutDashboard, ReceiptText, Users, User, PlusCircle, TrendingUp } from 'lucide-react-native';
import { theme as appTheme } from '../theme';

import DashboardScreen from '../screens/DashboardScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import LoginScreen from '../screens/LoginScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import GroupScreen from '../screens/GroupScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AddTransactionScreen from '../screens/AddTransactionScreen';
import { useFinanceStore } from '../store/useFinanceStore';
import { useGoogleAuth } from '../services/authService';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MyTabs() {
    return (
        <Tab.Navigator

            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: appTheme.colors.surface,
                    borderTopColor: 'rgba(0, 210, 255, 0.1)',
                    height: 70,
                    paddingBottom: 12,
                    paddingTop: 8,
                    borderTopWidth: 1,
                    elevation: 0,
                    // position: 'absolute', // Float over background
                },
                tabBarActiveTintColor: appTheme.colors.primary,
                tabBarInactiveTintColor: appTheme.colors.textSecondary,
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                },
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    tabBarLabel: 'Início',
                    tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Analytics"
                component={AnalyticsScreen}
                options={{
                    tabBarLabel: 'Análise',
                    tabBarIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Transactions"
                component={TransactionsScreen}
                options={{
                    tabBarLabel: 'Transações',
                    tabBarIcon: ({ color, size }) => <ReceiptText color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Group"
                component={GroupScreen}
                options={{
                    tabBarLabel: 'Grupo',
                    tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarLabel: 'Perfil',
                    tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
                }}
            />
        </Tab.Navigator>
    );
}

export default function AppNavigator() {
    const currentUser = useFinanceStore(state => state.currentUser);
    
    const isAuthenticated = !!currentUser;

    const navTheme = {
        ...DarkTheme,
        colors: {
            ...DarkTheme.colors,
            background: appTheme.colors.background,
            card: appTheme.colors.surface,
            text: '#FFFFFF',
            border: 'rgba(0, 210, 255, 0.1)',
        },
    };

    return (
        <NavigationContainer theme={navTheme}>
            <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_bottom', contentStyle: { backgroundColor: appTheme.colors.background } }}>
                {isAuthenticated ? (
                    <>
                        <Stack.Screen name="Main" component={MyTabs} />
                        <Stack.Screen name="AddTransaction" component={AddTransactionScreen} />
                    </>
                ) : (
                    <Stack.Screen name="Login" component={LoginScreen} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
