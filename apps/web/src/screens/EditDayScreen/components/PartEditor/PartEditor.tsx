import React from "react";
import { Text } from "@components/Text";
import IconButton from "@/screens/EditDayScreen/components/IconButton";
import OptionEditor from "@/screens/EditDayScreen/components/OptionEditor";
import TimingField from "@/screens/EditDayScreen/components/TimingField";
import type { PartDraft } from "@/screens/EditDayScreen/types";
import { createOption } from "@/screens/EditDayScreen/utils/dayDraft";
import {
  removeItem,
  replaceItem,
} from "@/screens/EditDayScreen/utils/listUtils";
import { getShownTotal } from "@/screens/EditDayScreen/utils/partTiming";
import styles from "./PartEditor.module.css";

interface Props {
  part: PartDraft;
  onChange: (part: PartDraft) => void;
  onRemove: () => void;
}

const NO_TOTAL = "–";

const PartEditor: React.FC<Props> = ({ part, onChange, onRemove }) => {
  const hasOptions = part.options.length > 1;
  const hasRest = Boolean(part.raw.rest);

  return (
    <article className={styles.part}>
      <header className={styles.header}>
        <span className={styles.number}>{part.label}</span>
        {part.type && (
          <Text color="gold" isBold>
            {part.type}
          </Text>
        )}
        <IconButton
          className={styles.remove}
          icon="trash"
          label={`הסרת חלק ${part.label}`}
          onClick={onRemove}
        />
      </header>
      <div className={styles.timing}>
        {!part.isTotalOnly && (
          <TimingField
            label="זמן סבב"
            value={part.interval}
            placeholder="2:30"
            onChange={(interval) => onChange({ ...part, interval })}
          />
        )}
        {hasRest && (
          <TimingField
            label="מנוחה"
            value={part.rest}
            onChange={(rest) => onChange({ ...part, rest })}
          />
        )}
        {part.isTotalOnly ? (
          <TimingField
            label="זמן כולל"
            value={part.total}
            placeholder="25:00"
            onChange={(total) => onChange({ ...part, total })}
          />
        ) : (
          <>
            <TimingField
              label="סבבים"
              value={part.rounds}
              placeholder="5"
              onChange={(rounds) => onChange({ ...part, rounds })}
            />
            <TimingField
              label="זמן כולל"
              value={getShownTotal(part) ?? NO_TOTAL}
            />
          </>
        )}
      </div>
      {part.options.map((option, index) => (
        <React.Fragment key={option.id}>
          {index > 0 && (
            <div className={styles.divider}>
              <Text size="sm" color="muted" isBold>
                OR
              </Text>
            </div>
          )}
          <OptionEditor
            option={option}
            number={index + 1}
            onChange={(next) =>
              onChange({ ...part, options: replaceItem(part.options, next) })
            }
            onRemove={
              hasOptions
                ? () =>
                    onChange({
                      ...part,
                      options: removeItem(part.options, option.id),
                    })
                : undefined
            }
          />
        </React.Fragment>
      ))}
      <button
        className={styles.addOption}
        type="button"
        onClick={() =>
          onChange({ ...part, options: [...part.options, createOption()] })
        }
      >
        + אפשרות נוספת (OR)
      </button>
    </article>
  );
};

export default PartEditor;
