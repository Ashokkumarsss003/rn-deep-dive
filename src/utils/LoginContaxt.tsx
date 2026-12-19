import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signOut } from "@react-native-firebase/auth";
import { GoogleSignin, isSuccessResponse } from "@react-native-google-signin/google-signin";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
interface LoginUserData {
    displayName: string;
    email: string;
    photoURL: string;
    phoneNumber?: string;
}
interface LoginContextType {
    isLogin: boolean;
    isLoading: boolean;
    loginUserData: LoginUserData | null;
    logoutHandler: () => void;
    loginHandler: () => void;
    updateLoginUserDataHandler: (data: LoginUserData) => void
}


const LoginContext = createContext<LoginContextType | undefined>(undefined)

export const LoginProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isLogin, setIsLogin] = useState<boolean>(false);
    const [loginUserData, setLoginUserData] = useState<LoginUserData | null>(null);
    const [isLoading, setIsLoading] = useState(true)

    const loginHandler = useCallback(async () => {
        try {
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            const response = await GoogleSignin.signIn();

            if (isSuccessResponse(response) && response.data.idToken) {
                // Exchange Google ID token for a Firebase credential
                const googleCredential = GoogleAuthProvider.credential(response.data.idToken);
                await signInWithCredential(getAuth(), googleCredential);
            }
        } catch (error) {
            console.error('Google Sign-In Error:', error);
        }
    }, [])

    const updateLoginUserDataHandler = useCallback((data: LoginUserData | null) => {
        setLoginUserData(data)
        setIsLogin(data === null ? false : true)
    }, []);
    const logoutHandler = useCallback(async () => {
        try {
            await GoogleSignin.signOut();
            await signOut(getAuth());
        } catch (error) {
            console.error('Google Sign-out Error:', error);
        }
    }, []);


    useEffect(() => {
        console.log("fetch userSaved data useErrect!")

        let timerRef = null;
        const auth = getAuth();
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setIsLoading(true)
            console.log("currentUser", currentUser)
            if (currentUser === null) {
                updateLoginUserDataHandler(null)
            } else {
                updateLoginUserDataHandler({
                    email: currentUser?.email ?? "",
                    displayName: currentUser?.displayName ?? "",
                    photoURL: currentUser?.photoURL ?? "",
                    phoneNumber: currentUser?.phoneNumber ?? "",
                })
            }
            timerRef = setTimeout(() => {
                setIsLoading(false)
            }, 2000)
        });
        return () => {
            unsubscribe;
            clearTimeout(timerRef!)
        }
    }, []);

    const values = useMemo(() => {
        return { isLogin, isLoading, loginUserData, loginHandler, logoutHandler, updateLoginUserDataHandler }
    }, [isLogin, isLoading, loginUserData, loginHandler, logoutHandler, updateLoginUserDataHandler]);
    return (
        <LoginContext.Provider value={values}>
            {children}
        </LoginContext.Provider>
    )
}

export const useLoginContext = () => {
    const context = useContext(LoginContext)
    if (!context) {
        throw new Error("Login context not properly set");
    }
    return context
}