import { Student } from "../api/type";
import { StudentINLocalDB } from "../database/studentTable";

export type RootStackParamList = {
    Home: undefined;

    CreateStudent: StudentINLocalDB | undefined;

    Students: undefined;
};