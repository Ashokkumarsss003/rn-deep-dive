
import React, { useCallback, useRef, useState } from 'react'
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native'

import { useLoginContext } from '../context/LoginContext'
import { useThemeContext } from '../context/ThemeContaxt'
import CustomBtn from '../components/CustomBtn'
import { printError } from '../utils/HealperFunc'
import { checkUserIdAndPassword } from '../database/services/studentService'

const LoginScreen = () => {
    const { loginHandler } = useLoginContext()
    const { colors } = useThemeContext()

    const userIdRef = useRef('LIB-001')
    const passwordRef = useRef('1234')

    const [passwordVisible, setPasswordVisible] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleSubmit = useCallback(async () => {
        const userId = userIdRef.current.trim()
        const password = passwordRef.current.trim()

        if (!userId || !password) {
            Alert.alert('Required Fields', 'Please enter your User ID and Password.')
            return
        }

        try {
            setLoading(true)

            const student = await checkUserIdAndPassword(userId, password)

            if (!student) {
                Alert.alert('Login Failed', 'Invalid User ID or Password.')
                return
            }

            loginHandler({
                role: 'Stu',
                studentData: student,
            })
        } catch (error) {
            printError('Error in student login', error)

            const message =
                error instanceof Error
                    ? error.message
                    : 'Something went wrong. Please try again.'

            Alert.alert('Login Failed', message)
        } finally {
            setLoading(false)
        }
    }, [loginHandler])

    const loginAsLibrarian = useCallback(() => {
        loginHandler({ role: 'Lib' })
    }, [loginHandler])

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.pageBgColor }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.content}>

                    {/* App Header */}
                    <View style={styles.header}>
                        <View
                            style={[
                                styles.logoContainer,
                                { backgroundColor: colors.primaryColor },
                            ]}
                        >
                            <Text style={styles.logoText}>M</Text>
                        </View>

                        <Text style={[styles.appName, { color: colors.pageTextColor }]}>
                            My Library
                        </Text>

                        <Text style={[styles.tagline, { color: colors.secondaryTextColor }]}>
                            Your knowledge journey starts here
                        </Text>
                    </View>

                    {/* Login Card */}
                    <View
                        style={[
                            styles.loginCard,
                            {
                                backgroundColor: colors.cardBgColor,
                                borderColor: colors.cardBorderColor,
                            },
                        ]}
                    >
                        <Text style={[styles.welcomeText, { color: colors.pageTextColor }]}>
                            Welcome Back!
                        </Text>

                        <Text style={[styles.description, { color: colors.secondaryTextColor }]}>
                            Login to continue to your account.
                        </Text>

                        {/* Student Login */}
                        <View style={styles.sectionHeader}>
                            <Text style={[styles.sectionTitle, { color: colors.pageTextColor }]}>
                                Student Login
                            </Text>
                            <Text style={[styles.sectionSubtitle, { color: colors.secondaryTextColor }]}>
                                Enter your registered credentials
                            </Text>
                        </View>

                        {/* User ID */}
                        <Text style={[styles.label, { color: colors.labelTextColor }]}>
                            User ID
                        </Text>

                        <TextInput
                            placeholder="Enter your User ID"
                            placeholderTextColor={colors.placeholderTextColor}
                            onChangeText={(value) => {
                                userIdRef.current = value
                            }}
                            autoCapitalize="characters"
                            autoCorrect={false}
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.textInputBackgroundColor,
                                    color: colors.textInputTextColor,
                                    borderColor: colors.textInputBorderColor,
                                },
                            ]}
                        />

                        {/* Password */}
                        <Text style={[styles.label, { color: colors.labelTextColor }]}>
                            Password
                        </Text>

                        <View
                            style={[
                                styles.passwordContainer,
                                {
                                    backgroundColor: colors.textInputBackgroundColor,
                                    borderColor: colors.textInputBorderColor,
                                },
                            ]}
                        >
                            <TextInput
                                placeholder="Enter your password"
                                placeholderTextColor={colors.placeholderTextColor}
                                onChangeText={(value) => {
                                    passwordRef.current = value
                                }}
                                secureTextEntry={!passwordVisible}
                                autoCapitalize="none"
                                autoCorrect={false}
                                style={[
                                    styles.passwordInput,
                                    { color: colors.textInputTextColor },
                                ]}
                            />

                            <TouchableOpacity
                                onPress={() => setPasswordVisible(prev => !prev)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.showPassword, { color: colors.primaryColor }]}>
                                    {passwordVisible ? 'Hide' : 'Show'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Submit Button */}
                        <View style={styles.submitButton}>
                            {loading ? (
                                <View
                                    style={[
                                        styles.loadingButton,
                                        { backgroundColor: colors.disabledButtonBgColor },
                                    ]}
                                >
                                    <ActivityIndicator color={colors.buttonTextColor} />
                                    <Text style={{ color: colors.buttonTextColor, marginLeft: 8 }}>
                                        Please wait...
                                    </Text>
                                </View>
                            ) : (
                                <CustomBtn
                                    title="Login as Student"
                                    onPress={handleSubmit}
                                />
                            )}
                        </View>

                        {/* Divider */}
                        <View style={styles.dividerContainer}>
                            <View style={[styles.divider, { backgroundColor: colors.dividerColor }]} />
                            <Text style={[styles.orText, { color: colors.secondaryTextColor }]}>
                                OR
                            </Text>
                            <View style={[styles.divider, { backgroundColor: colors.dividerColor }]} />
                        </View>

                        {/* Librarian Login */}
                        <Text style={[styles.librarianTitle, { color: colors.pageTextColor }]}>
                            Are you a Librarian?
                        </Text>

                        <Text style={[styles.librarianDescription, { color: colors.secondaryTextColor }]}>
                            Access the library management dashboard.
                        </Text>

                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={loginAsLibrarian}
                            style={[
                                styles.librarianButton,
                                {
                                    backgroundColor: colors.selectedBgColor,
                                    borderColor: colors.selectedBorderColor,
                                },
                            ]}
                        >
                            <Text style={[styles.librarianButtonText, { color: colors.primaryColor }]}>
                                Login as Librarian
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <Text style={[styles.footer, { color: colors.secondaryTextColor }]}>
                        My Library • Manage. Learn. Grow.
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

export default LoginScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingVertical: 30,
        paddingHorizontal: 20,
    },
    content: {
        width: '100%',
        maxWidth: 450,
        alignSelf: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
    },
    logoContainer: {
        width: 72,
        height: 72,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    logoText: {
        fontSize: 38,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    appName: {
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    tagline: {
        fontSize: 14,
        marginTop: 7,
    },
    loginCard: {
        borderWidth: 1,
        borderRadius: 20,
        padding: 22,
        elevation: 3,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: '700',
    },
    description: {
        fontSize: 14,
        marginTop: 7,
        marginBottom: 28,
    },
    sectionHeader: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    sectionSubtitle: {
        fontSize: 13,
        marginTop: 5,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        height: 50,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 14,
        fontSize: 15,
        marginBottom: 20,
    },
    passwordContainer: {
        height: 50,
        borderWidth: 1,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        marginBottom: 24,
    },
    passwordInput: {
        flex: 1,
        height: '100%',
        fontSize: 15,
        paddingVertical: 0,
    },
    showPassword: {
        fontSize: 13,
        fontWeight: '700',
        paddingLeft: 10,
    },
    submitButton: {
        marginTop: 2,
    },
    loadingButton: {
        height: 48,
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },
    divider: {
        flex: 1,
        height: 1,
    },
    orText: {
        fontSize: 12,
        fontWeight: '600',
        marginHorizontal: 14,
    },
    librarianTitle: {
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
    },
    librarianDescription: {
        fontSize: 13,
        textAlign: 'center',
        marginTop: 6,
        marginBottom: 16,
    },
    librarianButton: {
        height: 48,
        borderRadius: 10,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    librarianButtonText: {
        fontSize: 15,
        fontWeight: '700',
    },
    footer: {
        fontSize: 12,
        textAlign: 'center',
        marginTop: 25,
    },
})
