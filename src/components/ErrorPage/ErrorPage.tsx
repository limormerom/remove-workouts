import React from "react";
import { BackLink } from "@components/BackLink";
import { Page } from "@components/Page";
import styles from "./ErrorPage.module.css";

interface Props {
  message: string;
}

const ErrorPage: React.FC<Props> = ({ message }) => (
  <Page>
    <BackLink to="/" label="כל השיעורים" />
    <p className={styles.error}>
      שגיאה בקובץ <bdi>workouts.json</bdi>: {message}
    </p>
  </Page>
);

export default ErrorPage;
