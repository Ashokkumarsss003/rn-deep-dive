import { StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native'
import React, { useCallback, useRef, useState } from 'react'
import { useThemeContext } from '../utils/ThemeContext';

interface CustomTextInputProps {
    lable?: string;
    valueRef: { current: string };
    placeholder?: string;
    secureTextEntry?: boolean;
    containerStyle?: ViewStyle;
    onFocus?: () => void
}

const CustomTextInput = ({ valueRef, placeholder, secureTextEntry = false, containerStyle, lable, onFocus }: CustomTextInputProps) => {
    const { colors } = useThemeContext()
    const updateRefValue = useCallback((text: string) => {
        valueRef.current = text;
    }, []);
    return (
        <View style={[{ gap: 4, }, containerStyle]}>
            {lable &&
                <Text style={{ color: colors.pageTextColor, fontSize: 15 }}>{lable}</Text>
            }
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
                    fontSize: 16
                }}
                onFocus={onFocus}
                placeholderTextColor={colors.placeholderTextColor}
            />
        </View>
    )
}

export default CustomTextInput