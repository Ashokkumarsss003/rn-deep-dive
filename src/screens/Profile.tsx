import { AppState, Button, NativeModules, StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useTheme } from '../components/ThemeContaxt'

const { DeveloperMode } = NativeModules;

const Profile = ({ props }: { props?: any }) => {
    const { pushScreen, } = useTheme()

    const [isDevMode, setIsDevMode] = useState(false);

    const checkDeveloperMode = async () => {
        try {
            const enabled = await DeveloperMode.isDeveloperModeEnabled();
            setIsDevMode(enabled);
        } catch (error) {
            console.error('Failed to check developer mode:', error);
        }
    };


    useEffect(() => {
        // Check immediately when the app opens
        checkDeveloperMode();

        // Re-check whenever the app comes back to the foreground
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'active') {
                checkDeveloperMode();
            }
        });

        return () => subscription.remove();
    }, []);

    if (isDevMode) {
        return (
            <View style={styles.blockedContainer}>
                <Text style={styles.title}>Access Restricted</Text>
                <Text style={styles.message}>
                    Please turn off Developer Options in your device settings to use this app.
                </Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, }}>
            <Text>Profile {props?.name}</Text>
            <Button
                title='Other'
                onPress={() => { pushScreen("Other", { "from": "navigate from profile" }) }}
            />
        </View>
    )
}

export default Profile
const styles = StyleSheet.create({
    blockedContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    message: { textAlign: 'center', color: '#555' },
});