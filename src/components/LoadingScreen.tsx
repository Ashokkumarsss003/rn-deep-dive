import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import React, { memo } from 'react'

interface LoadingScreenProps {
    isLoading: boolean;
}

const LoadingScreen = ({ isLoading }: LoadingScreenProps) => {
    if (!isLoading) {
        return null;
    }
    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#007AFF" />
        </View>
    )
}

export default memo(LoadingScreen)

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});