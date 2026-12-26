import { StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native'
import React from 'react'
import { useThemeContext } from '../context/ThemeContaxt';


interface CustomBtnType {
    title: string;
    onPress: (data?: any) => void;
    btnStyle?: ViewStyle;
    btnTextStyle?: TextStyle;
}
const CustomBtn = (probs: CustomBtnType) => {
    const { colors } = useThemeContext()
    return (
        <TouchableOpacity
            style={[{
                backgroundColor: colors.buttonBgColor,
                borderWidth: 0.5,
                borderRadius: 8,
                alignItems: "center",
                justifyContent: "center",
                opacity: 0.5,
                paddingVertical: 10,
                paddingHorizontal: 10,
                marginTop: 20,
            }, probs.btnStyle]}
            onPress={probs.onPress}
        >
            <Text style={[{ fontSize: 14, color: colors.buttontextColor, fontWeight: "800" }, probs.btnTextStyle]}>{probs.title}</Text>
        </TouchableOpacity>
    )
}

export default CustomBtn

const styles = StyleSheet.create({})