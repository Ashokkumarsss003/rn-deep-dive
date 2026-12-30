import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useMemo } from 'react'
import { useNavigation } from '@react-navigation/native';
import { useLoginContext } from '../context/LoginContext';

interface CustomHeaderProps {
    title?: string;
}
const CustomHeader: React.FC<CustomHeaderProps> = ({ title }) => {
    const navigation = useNavigation()
    const canGoBack = useMemo(() => navigation.canGoBack(), [navigation]);

    const goBack = useCallback(() => { navigation.canGoBack() && navigation.goBack() }, [navigation])
    return (
        <View style={styles.container}>
            <View style={{ flexDirection: "row" }}>
                {
                    canGoBack &&
                    <TouchableOpacity
                        onPress={goBack}
                    >
                        <Image
                            source={require("../assets/backImage.png")}
                            style={styles.backimage}
                        />
                    </TouchableOpacity>
                }
                <Text style={styles.title}>{title}</Text>
            </View>
        </View >
    )
}

export default CustomHeader

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 14,
        paddingHorizontal: 15,
        alignItems: "center",
        backgroundColor: "#a7a59a"
    },
    backimage: {
        height: 30,
        width: 30,
        marginRight: 15
    },
    profileImage: {
        height: 20,
        width: 20,
    },
    title: {
        fontSize: 22
    }
})