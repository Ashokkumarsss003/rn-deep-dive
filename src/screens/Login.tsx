import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useCallback, useRef } from 'react'
import CustomTextInput from '../component/CustomTextInput'
import { useThemeContext } from '../utils/ThemeContext'
import CustomBtn from '../component/CustomBtn'
import { useLoginContext } from '../utils/LoginContext'

const Login = () => {
    const { colors } = useThemeContext()
    const { loginHandler } = useLoginContext()
    const userNameRef = useRef("");
    const userEmailRef = useRef("");

    const handlerSubmit = useCallback(() => {
        if (!userNameRef.current || !userEmailRef.current) {
            Alert.alert("Alert", "Fill all the details!")
            return
        }
        loginHandler({ userName: userNameRef.current, email: userEmailRef.current })
    }, []);

    return (
        <View style={{ flex: 1, justifyContent: "center" }}>
            <ScrollView contentContainerStyle={{ height: "100%", alignSelf: "center", width: "90%", }}>
                <View style={{ flex: 1, gap: 20, width: "90%", alignSelf: "center", justifyContent: "center" }}>
                    <Text style={[styles.loginText, { color: colors.pageTextColor }]}>Login Page</Text>
                    <View style={{ gap: 15 }}>
                        <CustomTextInput
                            lable='User Name'
                            placeholder='Enter your user name'
                            valueRef={userNameRef}
                        />
                        <CustomTextInput
                            lable='Email'
                            placeholder='Enter your Email'
                            valueRef={userEmailRef}
                        />
                    </View>
                    <CustomBtn
                        title='Submit'
                        onPress={handlerSubmit}
                    />
                </View>
            </ScrollView >
        </View >
    )
}

export default Login

const styles = StyleSheet.create({
    loginText: {
        fontSize: 25,
        fontWeight: "800",
        color: "black",
        alignSelf: "center",
    }
})