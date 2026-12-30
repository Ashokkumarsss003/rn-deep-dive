import { StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native'
import React, { useCallback, useRef, useState } from 'react'
import { useThemeContext } from '../context/ThemeContext';

interface CustomTextInputProps {
    valueRef?: { current: string };
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    secureTextEntry?: boolean;
    containerStyle?: ViewStyle;
    editable?: boolean;
}

const CustomTextInput = ({ valueRef, placeholder, secureTextEntry = false, containerStyle, onChangeText, value, editable = true }: CustomTextInputProps) => {
    const { colors } = useThemeContext()
    const updateRefValue = useCallback((text: string) => {
        if (valueRef) {
            valueRef.current = text
        }
        if (onChangeText) {
            onChangeText(text)
        }
    }, []);
    return (
        <View style={[{ gap: 2, }, containerStyle]}>
            {placeholder && <Text style={{ color: colors.pageTextColor }}>{placeholder}</Text>}
            <TextInput
                placeholder={placeholder}
                onChangeText={updateRefValue}
                value={value}
                secureTextEntry={secureTextEntry}
                style={{
                    borderWidth: 1,
                    borderRadius: 9,
                    paddingHorizontal: 10,
                    paddingVertical: 7,
                    backgroundColor: colors.textInputBackgroundColor,
                    color: colors.textInputTextColor,
                }}
                placeholderTextColor={colors.placeholderTextColor}
                editable={editable}
            />
        </View>
    )
}

export default CustomTextInput