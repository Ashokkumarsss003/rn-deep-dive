import React, { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";


const manageColor = {
    dark: {
        pageBgColor: "#302e2e",
        pageTextColor: "white",
        buttonBgColor: "blue",
        buttontextColor: "white",
    },
    light: {
        pageBgColor: "lightgray",
        pageTextColor: "black",
        buttonBgColor: "blue",
        buttontextColor: "white",
    }
}

interface ThemeContaxtType {
    isDarkMode: boolean;
    colors: typeof manageColor["dark"];
}

const ThemeContaxt = createContext<ThemeContaxtType | undefined>(undefined)

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const colorScema = useColorScheme();
    const isDarkMode = colorScema === "dark";

    const values = useMemo(() => {
        return {
            isDarkMode,
            colors: isDarkMode ? manageColor["dark"] : manageColor["light"]
        }
    }, [isDarkMode, manageColor])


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