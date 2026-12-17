import { Alert, BackHandler, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { memo, useCallback, useEffect, useRef, useState } from 'react'
import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics'
import { getData } from '../utils/storage';
import { MyCustomBtn, MyCustomTextInput } from '../components/MyCustomComponents';
import { useApp } from '../components/AppContext';
import { useTheme } from '../components/ThemeContaxt';
const rnBiometrics = new ReactNativeBiometrics({ allowDeviceCredentials: true });

const Login = () => {
    const { setIsAuthorized, resetStorageData } = useApp();
    const { colors } = useTheme();

    const [authMethod, setAuthMethod] = useState<"pin" | "biometrics" | null>(null)
    const userPinRef = useRef("");

    useEffect(() => {
        const suscription = BackHandler.addEventListener("hardwareBackPress", () => {
            console.log('Back button pressed, resetting authMethod and userPinRef')
            setAuthMethod(null);
            userPinRef.current = "";
            return true; // Prevent default back button behavior
        })
        return () => {
            suscription.remove()
        }
    }, [])



    const loginByPin = useCallback(() => setAuthMethod('pin'), [])
    const loginByBiometrics = useCallback(() => setAuthMethod('biometrics'), [])

    const handlePinCheck = useCallback(async () => {
        const userData = await getData();
        if (userPinRef.current === userData?.password) {
            setIsAuthorized(true)
        } else {
            Alert.alert('Incorrect PIN. Please try again.')
        }
    }, [setIsAuthorized]);

    const handleBiometricCheck = useCallback(async () => {
        try {
            const { available, biometryType } = await rnBiometrics.isSensorAvailable()
            console.log('Biometrics available:', available, 'Type:', biometryType)
            if (available) {
                console.log('Biometric authentication is supported:', biometryType);
                const { success } = await rnBiometrics.simplePrompt({ promptMessage: 'Confirm your identity' })
                if (success) {
                    console.log('Successful biometrics provided')
                    setIsAuthorized(true)
                } else {
                    console.log('User cancelled biometric prompt')
                    Alert.alert('Biometric authentication was cancelled.')
                }
            } else {
                console.log('Biometric authentication is not supported')
                Alert.alert('Biometric authentication is not supported on this device.')
            }
        } catch (error) {
            console.log('Error checking biometrics:', error)
            Alert.alert('An error occurred during biometric authentication.')
        }
    }, [setIsAuthorized]);

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            {
                authMethod === null && (
                    <>
                        <Text style={{ color: colors.pageTextColor }}>You need to authenticate to access the app</Text>
                        <View style={{ marginTop: 20, width: '80%', flexDirection: 'row', justifyContent: 'space-around' }}>
                            <MyCustomBtn title="Login by PIN" onPress={loginByPin} />
                            <MyCustomBtn title="Login by Biometrics" onPress={loginByBiometrics} />
                        </View>
                    </>
                )
            }
            {
                authMethod === 'pin' && (
                    <View style={{ marginTop: 20 }}>
                        <Text style={{ color: colors.pageTextColor }}>PIN Authentication Screen</Text>
                        {/* <TextInput
                            defaultValue=""
                            placeholder="Enter PIN"
                            placeholderTextColor={colors.inputPlaceholderColor}
                            selectionColor={colors.btnBgColor}
                            onChangeText={(text) => {
                                userPinRef.current = text;
                            }}
                            maxLength={6}
                            style={{
                                borderWidth: 1,
                                borderColor: colors.inputBorderColor,
                                backgroundColor: colors.inputBgColor,
                                color: colors.inputTextColor,
                                padding: 10,
                                marginVertical: 5,
                                borderRadius: 5,
                            }}
                            clearButtonMode="always"
                            enterKeyHint="done"
                            keyboardType="numeric"
                        /> */}

                        <MyCustomTextInput
                            valueRef={userPinRef}
                            placeholder={"Enter PIN"}
                            keyboardType='numeric'
                            otherprobs={{
                                maxLength: 6,
                            }}
                        />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 }}>
                            <MyCustomBtn title="Reset" onPress={resetStorageData} />
                            <MyCustomBtn title="Submit" onPress={handlePinCheck} />
                        </View>
                    </View>
                )
            }
            {
                authMethod === 'biometrics' && (
                    <View style={{ marginTop: 20 }}>
                        <Text style={{ color: colors.pageTextColor }}>Biometric Authentication Screen</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 }}>
                            <MyCustomBtn title="Authenticate" onPress={handleBiometricCheck} />
                        </View>
                    </View>
                )
            }

        </View>
    )
}
export default Login

const styles = StyleSheet.create({})