import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

interface UserData {
    userName: string;
    email: string;
}

interface LoginContextType {
    isAuthorizeUser: UserData | null;
    setIsAuthorizeUser: React.Dispatch<React.SetStateAction<UserData | null>>
    loginHandler: (data: UserData) => void;
    logoutHandler: () => void
}

const LoginContext = createContext<LoginContextType | undefined>(undefined);

export const LoginProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isAuthorizeUser, setIsAuthorizeUser] = useState<UserData | null>(null);

    const loginHandler = useCallback((data: UserData) => {
        setIsAuthorizeUser(data)
    }, [])

    const logoutHandler = useCallback(() => {
        setIsAuthorizeUser(null)
    }, [])

    const contextValue = useMemo(() => {
        return { isAuthorizeUser, loginHandler, logoutHandler, setIsAuthorizeUser }
    }, [isAuthorizeUser, loginHandler, logoutHandler, setIsAuthorizeUser])

    return (
        <LoginContext.Provider value={contextValue}>
            {children}
        </LoginContext.Provider>
    )
}

export const useLoginContext = () => {
    const contextValue = useContext(LoginContext);
    if (!contextValue) {
        throw new Error("Login Context is not perperly set")
    }
    return contextValue
}