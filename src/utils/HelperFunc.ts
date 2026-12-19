import { StyleSheet, Text, View } from 'react-native'
import React from 'react'

export const printLogs = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.log(message, optionalParams)
    }
}
export const printError = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.log(message, optionalParams)
    }
}
export const printWarn = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.log(message, optionalParams)
    }
}