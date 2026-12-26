import { StyleSheet, Text, View, ViewStyle } from 'react-native'
import React from 'react'
import CustomHeader from './CustomHeader'
import { useThemeContext } from '../context/ThemeContaxt'
import { useLoginContext } from '../context/LoginContext'

const Screen: React.FC<{ children?: React.ReactNode, title: string, viewStyle?: ViewStyle }> = ({ children, title, viewStyle }) => {
    const { colors } = useThemeContext()
    return (
        <View style={{ flex: 1, backgroundColor: colors.pageBgColor }}>
            {
                title &&
                <CustomHeader title={title} />
            }
            <View style={[{ flex: 1, paddingHorizontal: 15, }, viewStyle]}>
                {children}
            </View>
        </View>
    )
}

export default React.memo(Screen)

const styles = StyleSheet.create({})