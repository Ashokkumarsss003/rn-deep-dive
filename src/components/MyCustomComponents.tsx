import { memo, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, TextInput, TextInputProps, TouchableOpacity, Vibration } from "react-native";
import { useTheme } from "./ThemeContaxt";
import { moderateScale, scale, verticalScale } from "../utils/scaling";

export const MyCustomBtn = memo(({ title, onPress }: { title?: string; onPress?: () => void }) => {
    printData('Rendering MyCustomBtn with title:', title)
    const handleVibrate = () => {
        try {
            Vibration.vibrate(10);
            onPress && onPress()
        } catch (error) {
            printError(error)
        }
    }

    const { colors } = useTheme()
    return (
        <TouchableOpacity
            onPress={handleVibrate}
            style={{ padding: moderateScale(10), backgroundColor: colors.btnBgColor, borderRadius: moderateScale(5), marginVertical: moderateScale(5) }}
        >
            <Text style={{ color: colors.btnTextColor, fontSize: moderateScale(16) }} adjustsFontSizeToFit aria-checked>{title}</Text>
        </TouchableOpacity>
    )
})

interface MyCustomTextInputProps {
    placeholder?: string;
    value?: string;
    onChangeText?: (text: string) => void;
    secureTextEntry?: boolean;
    valueRef?: React.MutableRefObject<string>;
    inputRef?: React.RefObject<TextInput | null>;
    maxLength?: number;
    keyboardType?: TextInputProps["keyboardType"];
    otherprobs?: TextInputProps;
    focous?: (data: any) => void;
}

export const MyCustomTextInput = memo(({
    placeholder,
    value,
    onChangeText,
    secureTextEntry,
    valueRef,
    inputRef,
    maxLength,
    keyboardType,
    otherprobs,
    focous,
}: MyCustomTextInputProps) => {
    const { colors } = useTheme();

    return (
        <TextInput
            ref={inputRef}
            placeholder={placeholder}
            placeholderTextColor={colors.inputPlaceholderColor}
            selectionColor={colors.btnBgColor}
            defaultValue={value ?? valueRef?.current}
            onChangeText={(text) => {
                if (valueRef) {
                    valueRef.current = text;
                }
                onChangeText?.(text);
            }}
            secureTextEntry={secureTextEntry}
            maxLength={maxLength}
            keyboardType={keyboardType}
            style={{
                borderWidth: 1,
                borderColor: colors.inputBorderColor,
                backgroundColor: colors.inputBgColor,
                color: colors.inputTextColor,
                padding: moderateScale(10),
                marginVertical: moderateScale(5),
                borderRadius: moderateScale(5),
                fontSize: moderateScale(14)
            }}
            onFocus={focous}
            {...otherprobs}
        />
    );
});

export const printData = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.log(message, ...optionalParams)
    }
}
export const printWarn = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.warn(message, ...optionalParams)
    }
}
export const printError = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.error(message, ...optionalParams)
    }
}