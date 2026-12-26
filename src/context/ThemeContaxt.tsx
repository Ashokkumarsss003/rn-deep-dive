
import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useMemo,
    useState,
} from 'react'

import { useColorScheme } from 'react-native'

type Theme = 'dark' | 'light';

export const manageColor = {
    dark: {
        // Page
        pageBgColor: '#302E2E',
        pageTextColor: '#FFFFFF',

        // Cards and surfaces
        cardBgColor: '#424040',
        cardBorderColor: '#555252',
        surfaceBgColor: '#383636',
        modalBgColor: '#424040',
        modalOverlayColor: 'rgba(0, 0, 0, 0.7)',

        // Text
        primaryTextColor: '#FFFFFF',
        secondaryTextColor: '#BDBDBD',
        placeholderTextColor: '#A0A0A0',
        labelTextColor: '#D4D4D4',
        sectionTitleColor: '#FFFFFF',
        disabledTextColor: '#777777',

        // Buttons
        buttonBgColor: '#2563EB',
        buttonTextColor: '#FFFFFF',
        disabledButtonBgColor: '#555252',
        dangerButtonBgColor: '#991B1B',

        // Inputs
        textInputBackgroundColor: '#424040',
        textInputTextColor: '#FFFFFF',
        textInputBorderColor: '#666666',
        textInputFocusBorderColor: '#60A5FA',
        inputLabelColor: '#D4D4D4',

        // General
        dividerColor: '#555252',
        iconColor: '#BDBDBD',
        primaryColor: '#60A5FA',
        shadowColor: '#000000',

        // Selection
        selectedBgColor: '#1E3A8A',
        selectedBorderColor: '#60A5FA',

        // Status
        activeBgColor: '#14532D',
        activeTextColor: '#86EFAC',

        expiredBgColor: '#7F1D1D',
        expiredTextColor: '#FCA5A5',

        successBgColor: '#14532D',
        successTextColor: '#86EFAC',

        errorBgColor: '#7F1D1D',
        errorTextColor: '#FCA5A5',

        warningBgColor: '#78350F',
        warningTextColor: '#FCD34D',

        // Badge
        badgeBgColor: '#1E3A8A',
        badgeTextColor: '#BFDBFE',

        // Avatar
        avatarBgColor: '#1E40AF',
        avatarTextColor: '#FFFFFF',

        // Search
        searchBgColor: '#424040',
        searchBorderColor: '#666666',
    },

    light: {
        // Page
        pageBgColor: '#F5F6FA',
        pageTextColor: '#171717',

        // Cards and surfaces
        cardBgColor: '#FFFFFF',
        cardBorderColor: '#E5E7EB',
        surfaceBgColor: '#F9FAFB',
        modalBgColor: '#FFFFFF',
        modalOverlayColor: 'rgba(0, 0, 0, 0.45)',

        // Text
        primaryTextColor: '#171717',
        secondaryTextColor: '#737373',
        placeholderTextColor: '#999999',
        labelTextColor: '#404040',
        sectionTitleColor: '#171717',
        disabledTextColor: '#A3A3A3',

        // Buttons
        buttonBgColor: '#2563EB',
        buttonTextColor: '#FFFFFF',
        disabledButtonBgColor: '#D1D5DB',
        dangerButtonBgColor: '#DC2626',

        // Inputs
        textInputBackgroundColor: '#FFFFFF',
        textInputTextColor: '#171717',
        textInputBorderColor: '#D1D5DB',
        textInputFocusBorderColor: '#2563EB',
        inputLabelColor: '#404040',

        // General
        dividerColor: '#E5E7EB',
        iconColor: '#737373',
        primaryColor: '#2563EB',
        shadowColor: '#000000',

        // Selection
        selectedBgColor: '#EFF6FF',
        selectedBorderColor: '#2563EB',

        // Status
        activeBgColor: '#DCFCE7',
        activeTextColor: '#15803D',

        expiredBgColor: '#FEE2E2',
        expiredTextColor: '#DC2626',

        successBgColor: '#DCFCE7',
        successTextColor: '#15803D',

        errorBgColor: '#FEE2E2',
        errorTextColor: '#DC2626',

        warningBgColor: '#FEF3C7',
        warningTextColor: '#B45309',

        // Badge
        badgeBgColor: '#DBEAFE',
        badgeTextColor: '#2563EB',

        // Avatar
        avatarBgColor: '#DBEAFE',
        avatarTextColor: '#2563EB',

        // Search
        searchBgColor: '#FFFFFF',
        searchBorderColor: '#D1D5DB',
    },
};

type ThemeColors = typeof manageColor.dark

interface ThemeContextType {
    isDarkMode: boolean;
    theme: Theme;
    colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: ReactNode }) => {

    const systemColorScheme = useColorScheme()
    const isDarkMode = systemColorScheme === 'dark'

    const colors = isDarkMode
        ? manageColor.dark
        : manageColor.light

    const values: ThemeContextType = useMemo(() => ({
        isDarkMode,
        theme: isDarkMode ? "dark" : "light",
        colors
    }), [isDarkMode, colors]);

    return (
        <ThemeContext.Provider value={values}>
            {children}
        </ThemeContext.Provider>
    )
}

export const useThemeContext = () => {
    const context = useContext(ThemeContext)

    if (!context) {
        throw new Error('useThemeContext must be used inside ThemeProvider')
    }

    return context
}
