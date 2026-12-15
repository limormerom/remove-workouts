import React from "react";
import { BrandHeader } from "@components/BrandHeader";
import { getErrorMessage } from "@/utils/errorUtils";

interface Props {
  error?: string;
  onJsonLoad: (json: unknown) => void;
  onLoadError: (error: string) => void;
}

const FilePickerScreen: React.FC<Props> = ({
  error,
  onJsonLoad,
  onLoadError,
}) => {
  const hasError = Boolean(error);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      onJsonLoad(JSON.parse(text));
    } catch (readError) {
      onLoadError(`Couldn't read that file: ${getErrorMessage(readError)}`);
    }
  };

  return (
    <>
      <BrandHeader />
      <div className="page">
        <div className="notice">
          <p>
            The browser blocked loading <code>workouts.json</code> automatically
            (this happens when the page is opened straight from a file).
          </p>
          <p>
            Pick the file below, or run <code>npm run dev</code> in this folder
            and open <code>http://localhost:8765</code>.
          </p>
          {hasError && <p className="error">{error}</p>}
          <label>
            Choose workouts.json
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
            />
          </label>
        </div>
      </div>
    </>
  );
};

export default FilePickerScreen;
