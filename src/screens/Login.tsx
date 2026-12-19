import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useThemeContext } from '../utils/ThemeContext'
import CustomBtn from '../components/CustomBtn';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useLoginContext } from '../utils/LoginContaxt';
import CustomTextInput from '../components/CustomTextInput';
import { printError } from '../utils/HelperFunc';
import notifee from "@notifee/react-native"
import { showToastMessage } from '../components/ToastManager';



const Login = () => {
    const { colors, setUpdatedTheme, isDarkMode } = useThemeContext();
    const { loginHandler } = useLoginContext();
    const userNameRef = useRef("");
    const passwordRef = useRef("");


    const printData = useCallback(async () => {
        try {
            let response = await signInWithEmailAndPassword(getAuth(), "example@gmail.com", "example12345")
            console.log("response", response.user.displayName)
            console.log("userNameRef", userNameRef.current)
        } catch (error) {
            console.log("Error", error)
        }
    }, [])
    const createUser = useCallback(async () => {
        try {
            let response = await createUserWithEmailAndPassword(getAuth(), "example@gmail.com", "example1234")
            console.log("response", response.user.displayName)
            console.log("userNameRef", userNameRef.current)
        } catch (error) {
            console.log("Error", error)
        }
    }, [])

    const togalTheme = useCallback(() => setUpdatedTheme((pre) => pre === "light" ? "dark" : "light"), []);
    const resetTheme = useCallback(() => setUpdatedTheme(null), []);

    const showNotification = useCallback(async () => {
        try {
            await notifee.requestPermission();

            // Create a channel (required for Android)
            const channelId = await notifee.createChannel({
                id: 'default',
                name: 'Default Channel',
            });

            notifee.displayNotification({
                title: "Notificaation Title",
                body: "This is a notification body",
                data: {
                    "keyName": "keyData",
                },
                android: {
                    channelId,
                    // smallIcon: "name-of-a-small-icon",
                    pressAction: {
                        id: "default",
                    },
                }
            })

        } catch (error) {
            printError("Error::::", error)
        }
    }, [])


    return (
        <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: "10%", backgroundColor:"red" }}>
            <Text style={{ color: colors.pageTextColor, fontSize: 30, fontWeight: "700", alignSelf: "center", marginBottom: 20 }}>Login</Text>
            <CustomTextInput
                valueRef={userNameRef}
                placeholder='User Name'
            />
            <CustomTextInput
                valueRef={passwordRef}
                placeholder='Password'
                containerStyle={{ marginTop: 20 }}
            />
            <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 20 }}>
                <CustomBtn
                    title='Login with google'
                    onPress={loginHandler}
                />
                <CustomBtn
                    title='Check Email'
                    onPress={printData}
                />
            </View>
            <CustomBtn
                title='createUser'
                onPress={createUser}
            />
            <CustomBtn
                title='createUser'
                onPress={createUser}
            />
            <CustomBtn
                title='showNotification'
                onPress={showNotification}
            />
            <CustomBtn
                title='Show Toast Message'
                onPress={() => showToastMessage({ title: "Hello", body: "good morning", type: "success" })}
            />
            <CustomBtn
                title='Show Toast Message'
                onPress={() => showToastMessage({ title: "Hello2", body: "good morning", type: "info" })}
            />
            <CustomBtn
                title='Show Toast Message'
                onPress={() => showToastMessage({ title: "Hello3", body: "good morning", type: "error" })}
            />
            <CustomBtn
                title='Show Toast Message'
                onPress={() => showToastMessage({ title: "Hello4", body: "good morning", type: "success" })}
            />
        </View>
    )
}

export default Login

const styles = StyleSheet.create({})