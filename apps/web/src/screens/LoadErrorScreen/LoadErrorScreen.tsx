import React from "react";
import { Link } from "react-router";
import { BrandHeader } from "@components/BrandHeader";
import { Notice } from "@components/Notice";
import { Page } from "@components/Page";
import styles from "./LoadErrorScreen.module.css";

interface Props {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
}

const LoadErrorScreen: React.FC<Props> = ({ message, isRetrying, onRetry }) => (
  <>
    <BrandHeader />
    <Page>
      <Notice>
        <p>לא הצלחנו לטעון את האימונים.</p>
        <p className={styles.error}>{message}</p>
        <div className={styles.actions}>
          <button
            className={styles.retryButton}
            type="button"
            disabled={isRetrying}
            onClick={onRetry}
          >
            {isRetrying ? "טוען…" : "לנסות שוב"}
          </button>
          <Link className={styles.uploadLink} to="/upload">
            ניהול אימוני השבוע
          </Link>
        </div>
      </Notice>
    </Page>
  </>
);

export default LoadErrorScreen;
