import React, { useEffect, useState } from 'react';
import {
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { printError } from '../utils/HelperFunc';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets, NativeSafeAreaViewInstance } from 'react-native-safe-area-context';

export type ToastType = 'success' | 'error' | 'info';

export interface ShowToastMessageType {
    type: ToastType;
    title: string;
    body: string;
    duration?: number;
}

interface ToastItem extends Required<ShowToastMessageType> {
    id: string;
}

type Listener = (toast: ToastItem) => void;
let addToastListener: Listener | null = null;

// Calls your custom ToastContainer instead of react-native-toast-message
export const showToastMessage = ({
    type,
    title,
    body,
    duration = 3500,
}: ShowToastMessageType) => {
    try {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        if (addToastListener) {
            addToastListener({ id, type, title, body, duration });
        } else {
            console.warn('ToastContainer is not mounted yet');
        }
    } catch (error) {
        printError('Toast Error', error);
    }
};

const BORDER_COLORS: Record<ToastType, string> = {
    success: '#22C55E',
    error: '#EF4444',
    info: '#3B82F6',
};

const SingleToast = ({
    item,
    onRemove,
}: {
    item: ToastItem;
    onRemove: (id: string) => void;
}) => {
    const opacity = React.useRef(new Animated.Value(0)).current;
    const translateY = React.useRef(new Animated.Value(-12)).current;

    const dismiss = () => {
        Animated.parallel([
            Animated.timing(opacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: -12,
                duration: 200,
                useNativeDriver: true,
            }),
        ]).start(() => onRemove(item.id));
    };

    useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration: 220,
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: 0,
                duration: 220,
                useNativeDriver: true,
            }),
        ]).start();

        const timer = setTimeout(dismiss, item.duration);
        return () => clearTimeout(timer);
    }, []);

    return (
        <Animated.View
            style={[
                styles.toastCard,
                {
                    borderLeftColor: BORDER_COLORS[item.type],
                    opacity,
                    transform: [{ translateY }],
                },
            ]}
        >
            <TouchableOpacity activeOpacity={0.9} onPress={dismiss} style={styles.content}>
                <Text style={styles.title}>{item.title}</Text>
                {!!item.body && <Text style={styles.body}>{item.body}</Text>}
            </TouchableOpacity>
        </Animated.View>
    );
};

export const ToastContainer = () => {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    useEffect(() => {
        addToastListener = (newToast) => {
            setToasts((prev) => [...prev, newToast]);
        };
        return () => {
            addToastListener = null;
        };
    }, []);

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    if (toasts.length === 0) return null;
    const { top } = useSafeAreaInsets()
    console.log("top", top)
    return (
        <View pointerEvents="box-none" style={{
            position: 'absolute',
            top: top + 20,
            left: 0,
            right: 0,
            zIndex: 9999,
            elevation: 9999,
        }}>
            <View pointerEvents="box-none" style={styles.stack}>
                {toasts.map((item) => (
                    <SingleToast key={item.id} item={item} onRemove={removeToast} />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    stack: {
        paddingHorizontal: 16,
        gap: 10,
    },
    toastCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        borderLeftWidth: 5,
        paddingVertical: 12,
        paddingHorizontal: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 5,
    },
    content: {
        gap: 2,
    },
    title: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
    },
    body: {
        fontSize: 13,
        color: '#4B5563',
    },
});
