import React, { createContext, FC, useCallback, useContext, useMemo, useState } from "react";
import { Student } from "../database/services/studentService";


interface loginAsLibrereanFunProps {
    role: "Lib";
}
interface loginAsStudentFunProps {
    role: "Stu";
    studentData: Student;
}

interface LoginContextType {
    role: "Stu" | "Lib";
    isLibrerean: boolean;
    studentInfo: Student | null;
    isLogin: boolean;
    loginHandler: (data: loginAsLibrereanFunProps | loginAsStudentFunProps) => void;
    logoutHandler: () => void;
}
const LoginContext = createContext<LoginContextType | undefined>(undefined)

export const LoginProvider: FC<{ children: React.ReactNode }> = ({ children }) => {

    const [studentInfo, setStudentInfo] = useState<Student | null>(null)
    const [isLogin, setIsLogin] = useState<boolean>(false);
    const [role, setRole] = useState<"Stu" | "Lib">("Stu")

    const isLibrerean = useMemo(() => role === "Lib", [role])

    const loginHandler = useCallback((data:
        { role: "Lib" } |
        { role: "Stu", studentData: Student }
    ) => {
        if (data.role === "Lib") {
            setStudentInfo(null);
        } else {
            setStudentInfo(data.studentData)
        }
        if (data.role === "Lib" || data.role === "Stu") {
            setRole(data.role)
        }
        setIsLogin(true)
    }, [])
    const logoutHandler = useCallback(() => {
        setIsLogin(false)
    }, [])

    const value: LoginContextType = useMemo(() => {
        return ({ isLogin, loginHandler, logoutHandler, role, studentInfo, isLibrerean })
    }, [isLogin, loginHandler, logoutHandler, role, studentInfo, isLibrerean])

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