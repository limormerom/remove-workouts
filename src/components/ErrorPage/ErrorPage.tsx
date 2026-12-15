import React from "react";
import { BackLink } from "@components/BackLink";
import { Page } from "@components/Page";
import styles from "./ErrorPage.module.css";

interface Props {
  message: string;
}

const ErrorPage: React.FC<Props> = ({ message }) => (
  <Page>
    <BackLink to="/" label="All classes" />
    <p className={styles.error}>Error in workouts.json: {message}</p>
  </Page>
);

export default ErrorPage;
