import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useThemedTw } from '../hooks/useThemedTw';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

// Wrapper component to use hooks in class component
const ErrorBoundaryContent: React.FC<
  Props & State & { handleRetry: () => void }
> = ({ hasError, error, handleRetry }) => {
  const tw = useThemedTw();
  if (hasError) {
    return (
      <View style={tw`flex-1 justify-center items-center bg-primary p-4`}>
        <Text style={tw`text-xl font-bold text-text mb-4`}>
          Something went wrong
        </Text>
        <Text style={tw`text-text text-center mb-4`}>
          {error?.message || 'An unexpected error occurred'}
        </Text>
        <TouchableOpacity
          style={tw`bg-accent px-4 py-2 rounded`}
          onPress={handleRetry}>
          <Text style={tw`text-text font-semibold`}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return null;
};

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <ErrorBoundaryContent
          {...this.props}
          {...this.state}
          handleRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}
