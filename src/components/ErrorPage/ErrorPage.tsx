import React from "react";
import { Link } from "react-router";

interface Props {
  message: string;
}

const ErrorPage: React.FC<Props> = ({ message }) => (
  <div className="page">
    <Link className="back" to="/">
      ← All classes
    </Link>
    <p className="error">Error in workouts.json: {message}</p>
  </div>
);

export default ErrorPage;
