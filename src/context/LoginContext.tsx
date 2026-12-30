import React, { createContext, FC, useCallback, useContext, useMemo, useState } from "react";

interface LoginContextType {
    isLogin: boolean;
    loginHandler: () => void;
    logoutHandler: () => void;
}
const LoginContext = createContext<LoginContextType | undefined>(undefined)

export const LoginProvider: FC<{ children: React.ReactNode }> = ({ children }) => {

    const [isLogin, setIsLogin] = useState<boolean>(false);

    const loginHandler = useCallback(() => {
        setIsLogin(true)
    }, [])
    const logoutHandler = useCallback(() => {
        setIsLogin(false)
    }, [])

    const value: LoginContextType = useMemo(() => {
        return ({ isLogin, loginHandler, logoutHandler })
    }, [isLogin, loginHandler, logoutHandler])

    return (
        <LoginContext value={value}>
            {children}
        </LoginContext>
    )
}

export const useLoginContext = () => {
    const context = useContext(LoginContext);
    if (!context) {
        throw new Error("Login Context is not properly set");
    }
    return context;
}