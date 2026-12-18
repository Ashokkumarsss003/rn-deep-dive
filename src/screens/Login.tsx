import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useThemeContext } from '../utils/ThemeContext'
import CustomBtn from '../components/CustomBtn';
import {
    getAuth,
    onAuthStateChanged,
} from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useLoginContext } from '../utils/LoginContaxt';



const Login = () => {
    const { colors } = useThemeContext();
    const { loginHandler, updateLoginUserDataHandler } = useLoginContext();


    return (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: colors.pageTextColor }}>Login</Text>
            <CustomBtn
                title='Login'
                onPress={loginHandler}
                btnStyle={{ width: "80%" }}
            />
        </View>
    )
}

export default Login

const styles = StyleSheet.create({})