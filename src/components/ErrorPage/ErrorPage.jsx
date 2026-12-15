const ErrorPage = ({ message }) => (
  <div className="page">
    <a className="back" href="#/">
      ← All classes
    </a>
    <p className="error">Error in workouts.json: {message}</p>
  </div>
);

export default ErrorPage;
