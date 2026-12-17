import { Button, StatusBar, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useTheme } from '../components/ThemeContaxt'

const Main = () => {
    const { colors, theme, pushScreen } = useTheme();

    return (
        <View style={{ flex: 1, backgroundColor: colors.pageBgColor }}>
            <Text style={{ color: colors.pageTextColor }}>Main{colors.pageBgColor}  {theme}</Text>
            <Button
                title='Profile Screen'
                onPress={() => { pushScreen("Profile", { "name": "ashok kumar" }) }}
            />
            <Button
                title='Other'
                onPress={() => { pushScreen("Other", { "from": "navigate from main" }) }}

            />
        </View>
    )
}

export default Main

const styles = StyleSheet.create({})