import { Student } from "../api/type";

export type RootStackParamList = {
    Home: undefined;

    CreateStudent: Student | undefined;

    Students: undefined;
};