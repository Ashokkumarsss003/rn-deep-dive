import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { getData, resetData } from "../utils/storage";
import { Alert } from "react-native";


interface AppContextType {
    isRegistered: boolean | null,
    setIsRegistered: (value: boolean) => void,
    isAuthorized: boolean | null,
    setIsAuthorized: (value: boolean) => void,

    fetchRegistrationStatus: () => void
    handleLogoutHandler: () => void,
    resetStorageData: () => void;

    showScreen: "profile" | "secondaryScreen" | "HomeScreen";

    updateScreen: (screenName: "profile" | "secondaryScreen" | "HomeScreen") => void;
    goBack: () => void;
}

const AppContaxt = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isRegistered, setIsRegistered] = useState<boolean | null>(null);
    const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
    const [showScreen, setShowScreen] = useState<"profile" | "secondaryScreen" | "HomeScreen">("HomeScreen")
    const lastScreen = useRef<"profile" | "secondaryScreen" | "HomeScreen">("HomeScreen")

    const handleLogoutHandler = useCallback(() => {
        setIsRegistered(true);
        setIsAuthorized(false);
    }, [])

    const fetchRegistrationStatus = async () => {
        try {
            let data = await getData();
            setTimeout(() => {
                if (data) {
                    setIsRegistered(true);
                } else {
                    setIsRegistered(false);
                }
            }, 2000)
        } catch (error) {
            console.error('Error fetching registration status:', error);
        }
    }

    const resetStorageData = useCallback(async () => {
        Alert.alert("Warn", "Are you shure you want to reset the username and password", [
            { "text": "cancel" },
            {
                text: "Yes", onPress: async () => {
                    let data = await resetData();
                    if (data) {
                        setIsRegistered(null);
                        setIsAuthorized(null);
                    }
                    fetchRegistrationStatus()
                }
            }])

    }, [])

    const updateScreen = useCallback((screenName: "profile" | "secondaryScreen" | "HomeScreen") => {
        setShowScreen((pre) => {
            lastScreen.current = pre;
            return screenName;
        })
    }, [])

    const goBack = useCallback(() => {
        if (lastScreen.current !== "HomeScreen") {
            setShowScreen(lastScreen.current)
            lastScreen.current = "HomeScreen";
            return;
        }
        setShowScreen("HomeScreen")
        lastScreen.current = "HomeScreen";
    }, [])

    const contextValue = useMemo(() => ({
        isRegistered, isAuthorized, showScreen, setIsAuthorized, setIsRegistered, fetchRegistrationStatus, handleLogoutHandler, resetStorageData, updateScreen, goBack
    }), [isRegistered, isAuthorized, showScreen, setIsAuthorized, setIsRegistered, fetchRegistrationStatus, handleLogoutHandler, resetStorageData, updateScreen, goBack])

    return (
        <AppContaxt.Provider value={contextValue}>
            {children}
        </AppContaxt.Provider>
    )
}


export const useApp = () => {
    const contaxt = useContext(AppContaxt)
    if (!contaxt) {
        throw new Error("useApp must be used within an AppProvider")
    }
    return contaxt;
}