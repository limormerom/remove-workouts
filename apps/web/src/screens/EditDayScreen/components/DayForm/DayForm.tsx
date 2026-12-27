import React, { useState } from "react";
import { Link } from "react-router";
import { useMutation } from "@tanstack/react-query";
import type { RawWorkoutClass } from "@remove/shared";
import { Notice } from "@components/Notice";
import { Text } from "@components/Text";
import ClassEditor from "@/screens/EditDayScreen/components/ClassEditor";
import {
  checkRawClasses,
  createClass,
  toClassDraft,
  toRawClass,
} from "@/screens/EditDayScreen/utils/dayDraft";
import {
  removeItem,
  replaceItem,
} from "@/screens/EditDayScreen/utils/listUtils";
import { getErrorMessage } from "@/utils/errorUtils";
import styles from "./DayForm.module.css";

interface Props {
  initialClasses: RawWorkoutClass[];
  classNames: string[];
  onSave: (classes: RawWorkoutClass[]) => Promise<void>;
}

const DayForm: React.FC<Props> = ({ initialClasses, classNames, onSave }) => {
  const [drafts, setDrafts] = useState(() => initialClasses.map(toClassDraft));

  const save = useMutation({
    mutationFn: async () => {
      const classes = drafts.map(toRawClass);
      checkRawClasses(classes);

      await onSave(classes);
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    save.mutate();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {drafts.length === 0 && (
        <Notice as="p">
          <Text>אין שיעורים ביום הזה.</Text>
        </Notice>
      )}
      {drafts.map((draft) => (
        <ClassEditor
          key={draft.id}
          draft={draft}
          classNames={classNames}
          onChange={(next) => setDrafts((all) => replaceItem(all, next))}
          onRemove={() => setDrafts((all) => removeItem(all, draft.id))}
        />
      ))}
      <div className={styles.addClass}>
        <Text color="muted">הוספת שיעור</Text>
        {classNames.map((name) => (
          <button
            key={name}
            className={styles.className}
            type="button"
            onClick={() => setDrafts((all) => [...all, createClass(name)])}
          >
            + <Text>{name}</Text>
          </button>
        ))}
      </div>
      <div className={styles.footer}>
        {save.error && (
          <p className={styles.error} role="alert">
            {getErrorMessage(save.error)}
          </p>
        )}
        <div className={styles.actions}>
          <button
            className={styles.primaryButton}
            type="submit"
            disabled={save.isPending}
          >
            {save.isPending ? "שומר…" : "שמירה"}
          </button>
          <Link className={styles.secondaryButton} to="/upload">
            ביטול
          </Link>
        </div>
      </div>
    </form>
  );
};

export default DayForm;
