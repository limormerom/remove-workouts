import React, { Component } from "react";
import { ErrorPage } from "@components/ErrorPage";
import { getErrorMessage } from "@/utils/errorUtils";

interface Props {
  children: React.ReactNode;
}

interface State {
  errorMessage: string | null;
}

class ErrorBoundary extends Component<Props, State> {
  state: State = { errorMessage: null };

  static getDerivedStateFromError(error: unknown): State {
    return { errorMessage: getErrorMessage(error) };
  }

  render() {
    const { errorMessage } = this.state;
    if (errorMessage !== null) {
      return <ErrorPage message={errorMessage} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
