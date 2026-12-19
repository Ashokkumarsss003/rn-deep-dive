import { Image, StyleSheet, Text, View } from 'react-native'
import React, { useReducer } from 'react'
import { useThemeContext } from '../utils/ThemeContext'
import { useLoginContext } from '../utils/LoginContaxt'
import CustomBtn from '../components/CustomBtn'

const Home = () => {
    const { colors } = useThemeContext();
    const { loginUserData, logoutHandler } = useLoginContext();
    return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ color: colors.pageTextColor, fontSize: 18 }}>Home {loginUserData?.displayName}!</Text>
            <Text style={{ color: colors.pageTextColor, fontSize: 18 }}>Email: {loginUserData?.email}!</Text>
            {
                loginUserData?.photoURL &&
                <Image
                    source={{ uri: loginUserData?.photoURL, }}
                    style={{
                        height: 200,
                        width: 200,
                    }}
                />


            }


            <CustomBtn
                title='Logout'
                onPress={logoutHandler}
                btnStyle={{ width: 180, marginTop: 20 }}
            />
        </View>
    )
}

export default Home

const styles = StyleSheet.create({})