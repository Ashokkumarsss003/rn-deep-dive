import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, } from "react";
import { useColorScheme } from "react-native";
import { printData, printWarn } from "./MyCustomComponents";


const colorsBasedOnTheme = {
    dark: {
        pageBgColor: "#000000",
        pageTextColor: "#FFFFFF",
        btnBgColor: "#1E90FF",
        btnTextColor: "#FFFFFF",
        inputBgColor: "#1C1C1E",
        inputTextColor: "#FFFFFF",
        inputBorderColor: "#3A3A3C",
        inputPlaceholderColor: "#8E8E93",
    },
    light: {
        pageBgColor: "#FFFFFF",
        pageTextColor: "#000000",
        btnBgColor: "#007AFF",
        btnTextColor: "#FFFFFF",
        inputBgColor: "#F2F2F7",
        inputTextColor: "#000000",
        inputBorderColor: "#C7C7CC",
        inputPlaceholderColor: "#8E8E93",
    },
}

interface ThemeContaxtType {
    theme: "dark" | "light",
    themeHandler: (value: "dark" | "light" | "default") => void,
    colors: typeof colorsBasedOnTheme["light"]
}

const ThemeContaxt = createContext<ThemeContaxtType | undefined>(undefined);



export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<"dark" | "light">("light");
    const colorSchema = useColorScheme();

    const themeHandler = useCallback((value: "dark" | "light" | "default") => {
        if (value === "default") {
            setTheme(colorSchema ?? "light")
        } else {
            setTheme(value)
        }
    }, [colorSchema])

    useEffect(() => {
        setTheme(colorSchema ?? "light")
    }, [colorSchema])

    const colors = useMemo(() => colorsBasedOnTheme[theme], [theme])
    const contextValue = useMemo(() => ({ theme, themeHandler, colors }),
        [theme, themeHandler, colors]
    );
    return (
        <ThemeContaxt.Provider value={contextValue} >
            {children}
        </ThemeContaxt.Provider >
    )
}

export const useTheme = () => {
    const contaxt = useContext(ThemeContaxt);
    if (!contaxt) {
        throw new Error("Error in contaxt");
    }

    return contaxt;
}