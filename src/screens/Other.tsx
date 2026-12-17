import { Button, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useTheme } from '../components/ThemeContaxt'

const Other = ({ props }: any) => {
    const { pushScreen } = useTheme();
    console.log
    return (
        <View>
            <Text>Other {props.from}</Text>
            <Button
                title='Profile'
                onPress={() => { pushScreen("Profile",{name:"Rahul"}) }}
            />
        </View>
    )
}

export default Other

const styles = StyleSheet.create({})