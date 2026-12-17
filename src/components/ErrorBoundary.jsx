import React from 'react';
import { View, Text, Button } from 'react-native';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.log('Caught error:', error, errorInfo);
    }

    resetError = () => {
        this.setState({ hasError: false });
    };

    render() {
        if (this.state.hasError) {
            return (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text>Oops! Something broke.</Text>
                    <Button title="Reload" onPress={this.resetError} />
                </View>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
