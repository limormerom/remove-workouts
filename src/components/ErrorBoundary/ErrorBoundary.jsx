import { Component } from "react";
import { ErrorPage } from "@components/ErrorPage";

class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (error) {
      return <ErrorPage message={error.message} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
