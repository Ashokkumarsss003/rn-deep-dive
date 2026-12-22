import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useLoginContext } from '../utils/LoginContext'
import { useThemeContext } from '../utils/ThemeContext'
import CustomBtn from '../component/CustomBtn'

const Home = () => {
    const { isAuthorizeUser, logoutHandler } = useLoginContext();
    const { colors } = useThemeContext();



    return (
        <View style={styles.container}>
            <Text style={[styles.infoText, { color: colors.pageTextColor }]}>Hello this is a new build code reflected in your device</Text>
            <View style={{ gap: 6 }}>
                <Text style={[styles.infoText, { color: colors.pageTextColor }]}>User Name: {isAuthorizeUser?.userName!}</Text>
                <Text style={[styles.infoText, { color: colors.pageTextColor }]}>User Email Address: {isAuthorizeUser?.email}</Text>
            </View>
            <View style={{ gap: 6 }}>
                <CustomBtn
                    title='Logout'
                    onPress={logoutHandler}
                />
            </View>
        </View>
    )
}

export default Home

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    infoText: {
        fontSize: 20,
        fontWeight: 700,

    }
})