import { Alert, AppState, BackHandler, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { getData } from '../utils/storage'
import { CaptureProtection } from "react-native-capture-protection"
import { MyCustomBtn, MyCustomTextInput, printData } from '../components/MyCustomComponents'
import { useApp } from '../components/AppContext'
import { useTheme } from '../components/ThemeContaxt'
import { scale } from '../utils/scaling'
import { moderateScale } from 'react-native-size-matters'

const Home = () => {
    const { handleLogoutHandler, updateScreen } = useApp();
    const { colors } = useTheme();

    const [userDetails, setUserDetails] = useState<{ userName: string, password: string } | null>(null)
    // 1. Value Refs (stores text without causing re-renders)
    const nameValRef = useRef('');
    const fatherNameValRef = useRef('');
    const motherNameValRef = useRef('');
    const brotherNameValRef = useRef('');
    const companyNameValRef = useRef('');
    const collageNameValRef = useRef('');
    const cityNameValRef = useRef('');
    const stateValRef = useRef('');
    const districValRef = useRef('');
    const gameNameValRef = useRef('');

    // 2. TextInput Instance Refs (used to trigger .focus() on the next field)
    const nameInputRef = useRef<TextInput>(null);
    const fatherNameInputRef = useRef<TextInput>(null);
    const motherNameInputRef = useRef<TextInput>(null);
    const brotherNameInputRef = useRef<TextInput>(null);
    const companyNameInputRef = useRef<TextInput>(null);
    const collageNameInputRef = useRef<TextInput>(null);
    const cityNameInputRef = useRef<TextInput>(null);
    const stateInputRef = useRef<TextInput>(null);
    const districInputRef = useRef<TextInput>(null);
    const gameNameInputRef = useRef<TextInput>(null);

    const scrollViewRef = useRef<ScrollView>(null);

    const fetchUserDetails = async () => {
        try {
            const data = await getData();
            if (data) {
                setUserDetails(data);
            }
        } catch (error) { }
    }

    useEffect(() => {
        fetchUserDetails()

        // CaptureProtection.prevent()

        const subscribe = BackHandler.addEventListener('hardwareBackPress', () => {
            console.log('Back button pressed, resetting isAuthorized state');
            Alert.alert('Are you sure you want to exit?', undefined, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Exit', onPress: () => { BackHandler.exitApp() } }
            ]);
            return true; // Prevent default back button behavior
        })
        return () => {
            // CaptureProtection.allow()
            subscribe.remove()
        }
    }, [])

    const submitFormHandler = useCallback(() => {
        printData('name', nameValRef.current);
        printData('fatherName', fatherNameValRef.current);
        printData('motherName', motherNameValRef.current);
        printData('brotherName', brotherNameValRef.current);
        printData('companyName', companyNameValRef.current);
        printData('collageName', collageNameValRef.current);
        printData('cityName', cityNameValRef.current);
        printData('stateName', stateValRef.current);
        printData('districName', districValRef.current);
        printData('faverateGameName', gameNameValRef.current);
    }, []);


    // Scrolls the active input near the top of the viewport so the next input is visible
    const handleScrollToInput = useCallback((yPosition: number) => {
        scrollViewRef.current?.scrollTo({
            y: Math.max(0, yPosition - 85),
            animated: true,
        });
    }, []);

    const goToProfilePage = useCallback(() => { updateScreen("profile") }, [])
    const goToSecondaryPage = useCallback(() => { updateScreen("secondaryScreen") }, [])


    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0} // Adjust if you have a top header
        >
            <ScrollView
                ref={scrollViewRef}
                contentContainerStyle={{ flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >

                <Text style={{ color: colors.pageTextColor, fontSize: scale(20) }}>Hello {userDetails?.userName}</Text>

                <View style={{
                    flex: 1, flexDirection: "row", justifyContent: "space-between", marginHorizontal: moderateScale(10), marginTop: moderateScale(10), marginBottom: moderateScale(10),
                }}>
                    <MyCustomBtn title='Go to profile page' onPress={goToProfilePage} />
                    <MyCustomBtn title='Go to Secondary page' onPress={goToSecondaryPage} />
                </View>

                <MyCustomBtn title='Logout' onPress={handleLogoutHandler} />
                <MyCustomBtn
                    title='Allow Screenshot'
                    onPress={() => {
                        CaptureProtection.allow()
                    }}
                />
                <MyCustomFormInput
                    lable="Name"
                    valueRef={nameValRef}
                    inputRef={nameInputRef}
                    nextInputRef={fatherNameInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="Father Name"
                    valueRef={fatherNameValRef}
                    inputRef={fatherNameInputRef}
                    nextInputRef={motherNameInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="Mother Name"
                    valueRef={motherNameValRef}
                    inputRef={motherNameInputRef}
                    nextInputRef={brotherNameInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="Brother Name"
                    valueRef={brotherNameValRef}
                    inputRef={brotherNameInputRef}
                    nextInputRef={companyNameInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="Company Name"
                    valueRef={companyNameValRef}
                    inputRef={companyNameInputRef}
                    nextInputRef={collageNameInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="Collage Name"
                    valueRef={collageNameValRef}
                    inputRef={collageNameInputRef}
                    nextInputRef={cityNameInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="City Name"
                    valueRef={cityNameValRef}
                    inputRef={cityNameInputRef}
                    nextInputRef={stateInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="State"
                    valueRef={stateValRef}
                    inputRef={stateInputRef}
                    nextInputRef={districInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="Dictric"
                    valueRef={districValRef}
                    inputRef={districInputRef}
                    nextInputRef={gameNameInputRef}
                    onScrollTo={handleScrollToInput}
                    marginBottom={10}
                />
                <MyCustomFormInput
                    lable="Faverate game name"
                    valueRef={gameNameValRef}
                    inputRef={gameNameInputRef}
                    onScrollTo={handleScrollToInput}
                    onSubmitLast={submitFormHandler}
                    isLast
                    marginBottom={10}
                />

                <MyCustomBtn title="Submit Form" onPress={submitFormHandler} />
            </ScrollView>
        </KeyboardAvoidingView >
    )
}

export default Home

interface MyCustomFormInputProps {
    lable?: string;
    valueRef?: React.MutableRefObject<string>;
    inputRef?: React.RefObject<TextInput | null>;
    nextInputRef?: React.RefObject<TextInput | null>;
    onScrollTo?: (y: number) => void;
    onSubmitLast?: () => void;
    isLast?: boolean;
    marginBottom?: ViewStyle['marginBottom'];
    placeholder?: string;
}

const MyCustomFormInput = ({
    marginBottom,
    valueRef,
    inputRef,
    nextInputRef,
    onScrollTo,
    onSubmitLast,
    isLast = false,
    lable,
    placeholder,
}: MyCustomFormInputProps) => {
    // Stores the exact Y offset of this field inside the ScrollView
    const yOffsetRef = useRef<number>(0);
    const { colors } = useTheme();

    return (
        <View
            style={{ paddingHorizontal: 15, marginBottom }}
            onLayout={(event) => {
                console.log("Event", event)
                yOffsetRef.current = event.nativeEvent.layout.y;
            }}
        >
            {lable && <Text style={{ fontSize: moderateScale(14), color: colors.pageTextColor }}>{lable}</Text>}
            <MyCustomTextInput
                placeholder={placeholder ? placeholder : lable ? 'Enter your ' + lable.toLowerCase() : ''}
                valueRef={valueRef}
                inputRef={inputRef}
                focous={() => {
                    console.log("yOffsetRef.current", yOffsetRef.current)
                    onScrollTo?.(yOffsetRef.current);
                }}
                otherprobs={{
                    enterKeyHint: isLast ? 'done' : 'next',
                    // Keeps keyboard open when pressing "Next" so focus transitions smoothly
                    submitBehavior: isLast ? 'blurAndSubmit' : 'submit',
                    onSubmitEditing: () => {
                        if (!isLast && nextInputRef?.current) {
                            nextInputRef.current.focus();
                        } else if (isLast) {
                            onSubmitLast?.();
                        }
                    },
                }}
            />
        </View>
    );
};