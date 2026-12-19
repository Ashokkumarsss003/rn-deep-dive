import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";


const manageColor = {
    dark: {
        pageBgColor: "#302e2e",
        pageTextColor: "white",
        buttonBgColor: "blue",
        buttontextColor: "white",
        textInputBackgroundColor: "gray",
        textInputTextColor: "white",
        placeholderTextColor: "lightgray",

    },
    light: {
        pageBgColor: "lightgray",
        pageTextColor: "black",
        buttonBgColor: "blue",
        buttontextColor: "white",
        textInputBackgroundColor: "white",
        textInputTextColor: "black",
        placeholderTextColor: "gray"
    }
}
type theme = "dark" | "light" | null;
interface ThemeContaxtType {
    isDarkMode: boolean;
    colors: typeof manageColor["dark"];
    setUpdatedTheme: React.Dispatch<React.SetStateAction<theme>>
}

const ThemeContaxt = createContext<ThemeContaxtType | undefined>(undefined)

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

    const colorScema = useColorScheme();
    const [updatedTheme, setUpdatedTheme] = useState<theme>(null)
    const isDarkMode = colorScema === "dark";

    const togalTheme = useCallback((newTheme: theme) => setUpdatedTheme(newTheme), [])

    const values = useMemo(() => {
        let isNewDarkMode;
        switch (updatedTheme) {
            case "dark":
                isNewDarkMode = true;
                break;
            case "light":
                isNewDarkMode = false;
                break;
            default:
                isNewDarkMode = isDarkMode;
                break;
        }
        return {
            isDarkMode: isNewDarkMode,
            colors: isNewDarkMode ? manageColor["dark"] : manageColor["light"],
            setUpdatedTheme
        }
    }, [updatedTheme, isDarkMode, manageColor, setUpdatedTheme])


    return (
        <ThemeContaxt.Provider value={values}>
            {children}
        </ThemeContaxt.Provider>
    )
}

export const useThemeContext = () => {
    const contaxt = useContext(ThemeContaxt);
    if (!contaxt) {
        throw new Error("Context is not properly set")
    }
    return contaxt;
}