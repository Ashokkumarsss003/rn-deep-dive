import { StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native'
import React, { FC } from 'react'


interface CustomBtnProps {
    title: string;
    onPress: () => void;
    buttonStyle?: ViewStyle;
    buttonTextStyle?: TextStyle;
}
const CustomBtn: FC<CustomBtnProps> = ({ onPress, title, buttonStyle, buttonTextStyle }) => {
    return (
        <TouchableOpacity
            style={[{
                borderRadius: 8,
                borderWidth: 1,
                backgroundColor: "lightblue",
                paddingHorizontal: 10,
                paddingVertical: 6,
                alignItems: "center",
                justifyContent: "center"
            }, buttonStyle]}
            onPress={onPress}
        >
            <Text style={[{
                fontSize: 18,
                fontWeight: "700",
                color: "black"
            }, buttonTextStyle]}>{title}</Text>
        </TouchableOpacity>
    )
}

export default CustomBtn

const styles = StyleSheet.create({})