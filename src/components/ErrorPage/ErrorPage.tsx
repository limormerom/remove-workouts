import React from "react";

interface Props {
  message: string;
}

const ErrorPage: React.FC<Props> = ({ message }) => (
  <div className="page">
    <a className="back" href="#/">
      ← All classes
    </a>
    <p className="error">Error in workouts.json: {message}</p>
  </div>
);

export default ErrorPage;
