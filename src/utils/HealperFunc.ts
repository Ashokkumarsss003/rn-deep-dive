export const printLogs = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.log(message, ...optionalParams)
    }
}
export const printError = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.error(message, ...optionalParams)
    }
}
export const printWarn = (message?: any, ...optionalParams: any[]) => {
    if (__DEV__) {
        console.warn(message, ...optionalParams)
    }
}

export const formatDate = (date: string) => {
    const parsedDate = new Date(
        date.includes('-') && !date.includes('T')
            ? date.split('-').reverse().join('-')
            : date
    );

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

// Format time
export const formatTime = (time: string | null) => {
    if (!time) return '';

    const parsedDate = new Date(time);

    if (Number.isNaN(parsedDate.getTime())) {
        return '';
    }

    return parsedDate.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};