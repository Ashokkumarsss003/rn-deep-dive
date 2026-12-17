import { Alert, StyleSheet, Text, TextInput, View } from 'react-native'
import React, { useCallback } from 'react'
import { MyCustomBtn, MyCustomTextInput } from '../components/MyCustomComponents';
import { storeData } from '../utils/storage';
import { useApp } from '../components/AppContext';

const Regis = () => {
    const { setIsAuthorized, setIsRegistered } = useApp();

    const userNameRef = React.useRef("");
    const passwordRef = React.useRef("");

    const handleRegister = useCallback(() => {
        const userName = userNameRef.current;
        const password = passwordRef.current;
        if (!userName || !password) {
            Alert.alert('Please fill in both username and password fields.');
            return;
        }
        storeData({ userName, password }).then(() => {
            setIsAuthorized(false);
            setIsRegistered(true);
            userNameRef.current = ""
            passwordRef.current = ""
        }).catch((error) => {
            console.error('Error storing data:', error);
            Alert.alert('Registration failed. Please try again.');
        })
    }, [setIsAuthorized, setIsRegistered])
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={styles.title}>Fill the Details</Text>
            <MyCustomTextInput
                placeholder="Username"
                valueRef={userNameRef}
            />
            <MyCustomTextInput
                placeholder="Password"
                secureTextEntry
                valueRef={passwordRef}
            />

            <MyCustomBtn
                title="Register"
                onPress={handleRegister}
            />
        </View>
    )
}

export default Regis

const styles = StyleSheet.create({
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20
    }
})