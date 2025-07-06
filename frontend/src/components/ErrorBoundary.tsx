import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';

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
  const { colors } = useThemeColors();

  if (hasError) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: colors.primary,
          padding: 16,
        }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 16,
          }}>
          Something went wrong
        </Text>
        <Text
          style={{
            color: colors.text,
            textAlign: 'center',
            marginBottom: 16,
          }}>
          {error?.message || 'An unexpected error occurred'}
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: colors.accent,
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 4,
          }}
          onPress={handleRetry}>
          <Text
            style={{
              color: colors.text,
              fontWeight: '600',
            }}>
            Try Again
          </Text>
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
