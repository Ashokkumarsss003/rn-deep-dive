import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native'
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

const colors = {
    "dark": {
        "pageBgColor": "black",
        "pageTextColor": "white",
    },
    "light": {
        "pageBgColor": "white",
        "pageTextColor": "black",
    }
}
type validScreen = "Profile" | "HomeScreen" | "Other";

interface ThemeContaxtType {
    colors: typeof colors["dark"];
    theme: "dark" | "light";
    togelStatusBar: () => void;
    hideStatusBar: boolean;
    currentScreen: Partial<Record<validScreen, { [key: string]: any }>>;

    pushScreen: (screenName: validScreen, props?: { [key: string]: any }) => void;
    goBack: () => void
}
type StackScreenType = Partial<Record<validScreen, { [props: string]: any }>>;
const ThemeContaxt = createContext<ThemeContaxtType | undefined>(undefined)

export const ThemeContaxtProvider = ({ children }) => {
    const currentTheme = useColorScheme()
    const [hideStatusBar, setHideStatusBar] = useState(false);

    const [stackScreen, setStackScreen] = useState<StackScreenType[]>([{ "HomeScreen": { "name": "asdads" } }])
    console.log("stackScreen", stackScreen)

    const togelStatusBar = useCallback(() => setHideStatusBar(pre => !pre), []);

    const pushScreen = useCallback((screenName: validScreen, props?: { [key: string]: any }) => {
        setStackScreen(pre => ([...pre, { [screenName]: props ?? {} }]));
    }, [])

    const goBack = useCallback(() => {
        setStackScreen((pre) => {
            if (pre.length === 1) return pre;
            return pre.filter((item, index) => {
                if (index !== (pre.length - 1)) return item;
            })
        })
    }, [])

    const currentScreen = useMemo(() => stackScreen[stackScreen.length - 1], [stackScreen])

    const contaxtValue: ThemeContaxtType = useMemo(() => {
        let tempObj = { togelStatusBar, hideStatusBar, currentScreen, pushScreen, goBack }
        if (currentTheme === "dark") {
            return { ...tempObj, colors: colors["dark"], theme: "dark", }
        } else {
            return { ...tempObj, colors: colors["light"], theme: "light", }
        }
    }, [currentTheme, colors, togelStatusBar, hideStatusBar, currentScreen, pushScreen, goBack])


    return (
        <ThemeContaxt.Provider value={contaxtValue}>
            {children}
        </ThemeContaxt.Provider>
    )
}

const styles = StyleSheet.create({})


export const useTheme = () => {
    const contaxt = useContext(ThemeContaxt)
    if (!contaxt) {
        throw new Error("context is not properly set!");
    }
    return contaxt
}