import { StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native'
import React, { useCallback, useRef, useState } from 'react'
import { useThemeContext } from '../utils/ThemeContext';

interface CustomTextInputProps {
    valueRef: { current: string };
    placeholder?: string;
    secureTextEntry?: boolean;
    containerStyle?: ViewStyle
}

const CustomTextInput = ({ valueRef, placeholder, secureTextEntry = false, containerStyle }: CustomTextInputProps) => {
    const { colors } = useThemeContext()
    const updateRefValue = useCallback((text: string) => {
        valueRef.current = text;
    }, []);
    return (
        <View style={[{ gap: 2, }, containerStyle]}>
            <Text style={{ color: colors.pageTextColor }}>CustomTextInput</Text>
            <TextInput
                placeholder={placeholder}
                onChangeText={updateRefValue}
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
            />
        </View>
    )
}

export default CustomTextInput