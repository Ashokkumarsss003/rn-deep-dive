import { Button, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useTheme } from '../components/ThemeContaxt'

const Profile = ({ props }: { props?: any }) => {
    const { pushScreen, } = useTheme()

    return (
        <View style={{ flex: 1, }}>
            <Text>Profile {props?.name}</Text>
            <Button
                title='Other'
                onPress={() => { pushScreen("Other",{"from":"navigate from profile"}) }}
            />
        </View>
    )
}

export default Profile

const styles = StyleSheet.create({})