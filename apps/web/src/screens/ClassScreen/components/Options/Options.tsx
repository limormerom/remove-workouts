import React, { Fragment } from "react";
import { Text } from "@components/Text";
import { getOptionTitle, SHARED_OPTIONS_TITLE } from "@/utils/exerciseUtils";
import ExerciseGroup from "./components/ExerciseGroup";
import styles from "./Options.module.css";

interface Props {
  options: string[][];
  shared: string[];
  titles: (string | undefined)[];
  defaultTitles: string[];
  isSeparate: boolean;
}

const Options: React.FC<Props> = ({
  options,
  shared,
  titles,
  defaultTitles,
  isSeparate,
}) => (
  <div className={styles.options}>
    {options.map((lines, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && (
          <div className={styles.or}>
            <Text color="gold" isBold>
              OR
            </Text>
          </div>
        )}
        <ExerciseGroup
          lines={lines}
          isSeparate={isSeparate}
          title={getOptionTitle(
            titles,
            optionIndex,
            options.length,
            defaultTitles,
          )}
        />
      </Fragment>
    ))}
    {shared.length > 0 && (
      <ExerciseGroup
        lines={shared}
        isSeparate={isSeparate}
        title={SHARED_OPTIONS_TITLE}
        isShared
      />
    )}
  </div>
);

export default Options;
