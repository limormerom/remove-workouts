import React from "react";
import { BackButton } from "@components/BackButton";
import { Page } from "@components/Page";
import { Text } from "@components/Text";

interface Props {
  message: string;
}

const ErrorPage: React.FC<Props> = ({ message }) => (
  <Page>
    <BackButton to="/" />
    <p>
      <Text color="error">
        שגיאה בקובץ <Text>workouts.json</Text>: {message}
      </Text>
    </p>
  </Page>
);

export default ErrorPage;
