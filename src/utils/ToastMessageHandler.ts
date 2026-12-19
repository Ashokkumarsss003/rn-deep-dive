import Toast, { ToastType } from 'react-native-toast-message';
import { printError } from './HelperFunc';

interface ShowToastMessageType {
    type: ToastType;
    title: string;
    body: string;
    visibilityTime?: number;
}

const DEFAULT_DURATION = 3000;
const HIDE_ANIMATION_BUFFER = 350;

const toastQueue: Required<ShowToastMessageType>[] = [];
let isShowingToast = false;
let queueTimer: ReturnType<typeof setTimeout> | null = null;

const processToastQueue = () => {
    if (isShowingToast || toastQueue.length === 0) {
        return;
    }

    const next = toastQueue.shift()!;
    isShowingToast = true;

    try {
        Toast.show({
            autoHide: true,
            type: next.type,
            text1: next.title,
            text2: next.body,
            visibilityTime: next.visibilityTime,
            onHide: () => {
                if (queueTimer) {
                    clearTimeout(queueTimer);
                    queueTimer = null;
                }
                isShowingToast = false;
                processToastQueue();
            },
        });

        // Fallback in case onHide doesn't fire after a manual dismiss or edge case
        queueTimer = setTimeout(() => {
            isShowingToast = false;
            processToastQueue();
        }, next.visibilityTime + HIDE_ANIMATION_BUFFER);
    } catch (error) {
        isShowingToast = false;
        printError('Toast Error', error);
        processToastQueue();
    }
};

export const showToastMessage = ({
    type,
    body,
    title,
    visibilityTime = DEFAULT_DURATION,
}: ShowToastMessageType) => {
    toastQueue.push({ type, body, title, visibilityTime });
    processToastQueue();
};
