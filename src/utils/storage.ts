import * as Keychain from 'react-native-keychain'
interface UserInformation {
    userName: string;
    password: string;
}
export const storeData = async (userInformation: UserInformation) => {
    await Keychain.setGenericPassword(userInformation.userName, userInformation.password);
}

export const getData = async (): Promise<UserInformation | null> => {
    const credentials = await Keychain.getGenericPassword();
    if (credentials) {
        return { userName: credentials.username, password: credentials.password };
    }
    return null;
}
export const resetData = async () => {
    return Keychain.resetGenericPassword().then(() => {
        return true
    }).catch(() => {
        return false;
    })
}