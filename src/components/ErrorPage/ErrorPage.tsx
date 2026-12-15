import React from "react";
import { BackButton } from "@components/BackButton";
import { Page } from "@components/Page";
import styles from "./ErrorPage.module.css";

interface Props {
  message: string;
}

const ErrorPage: React.FC<Props> = ({ message }) => (
  <Page>
    <BackButton to="/" />
    <p className={styles.error}>
      שגיאה בקובץ <bdi>workouts.json</bdi>: {message}
    </p>
  </Page>
);

export default ErrorPage;
