import React, { useId, useState } from "react";
import { Text } from "@components/Text";
import IconButton from "@/screens/EditDayScreen/components/IconButton";
import PartEditor from "@/screens/EditDayScreen/components/PartEditor";
import type { ClassDraft } from "@/screens/EditDayScreen/types";
import {
  createPart,
  renumberParts,
} from "@/screens/EditDayScreen/utils/dayDraft";
import {
  removeItem,
  replaceItem,
} from "@/screens/EditDayScreen/utils/listUtils";
import styles from "./ClassEditor.module.css";

interface Props {
  draft: ClassDraft;
  classNames: string[];
  onChange: (draft: ClassDraft) => void;
  onRemove: () => void;
}

const getPartsText = (count: number): string =>
  count === 1 ? "חלק אחד" : `${count} חלקים`;

const ClassEditor: React.FC<Props> = ({
  draft,
  classNames,
  onChange,
  onRemove,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const titleId = useId();
  const nameOptions = classNames.includes(draft.name)
    ? classNames
    : [draft.name, ...classNames];

  const handleAddPart = () => {
    const parts = [...draft.parts, createPart(draft.parts.length + 1)];
    onChange({ ...draft, parts: renumberParts(parts) });
    setIsOpen(true);
  };

  return (
    <section className={styles.class} aria-labelledby={titleId}>
      <header className={styles.header}>
        <div className={styles.name}>
          <span aria-hidden="true">
            <Text>{draft.name}</Text>
          </span>
          <select
            id={titleId}
            className={styles.select}
            value={draft.name}
            aria-label="שיעור"
            title="החלפת שיעור"
            onChange={(event) =>
              onChange({ ...draft, name: event.target.value })
            }
          >
            {nameOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m8 10 4-4 4 4M8 14l4 4 4-4" />
          </svg>
        </div>
        <Text size="sm" color="faint">
          {getPartsText(draft.parts.length)}
        </Text>
        <div className={styles.actions}>
          <button className={styles.add} type="button" onClick={handleAddPart}>
            + חלק
          </button>
          <IconButton
            icon="trash"
            label={`הסרת ${draft.name}`}
            onClick={onRemove}
          />
          <IconButton
            icon="chevron"
            label={isOpen ? "קיפול" : "פתיחה"}
            isExpanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          />
        </div>
      </header>
      {isOpen && (
        <div className={styles.parts}>
          {draft.parts.map((part) => (
            <PartEditor
              key={part.id}
              part={part}
              onChange={(next) =>
                onChange({ ...draft, parts: replaceItem(draft.parts, next) })
              }
              onRemove={() =>
                onChange({
                  ...draft,
                  parts: renumberParts(removeItem(draft.parts, part.id)),
                })
              }
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default ClassEditor;
