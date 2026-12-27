import React, { useMemo, useState } from "react";
import { Outlet } from "react-router";
import type { DraftContext } from "@/hooks/useDraft";
import type { WorkoutsDraft } from "@/models";

const UploadLayout: React.FC = () => {
  const [draft, setDraft] = useState<WorkoutsDraft | null>(null);
  const context = useMemo<DraftContext>(() => ({ draft, setDraft }), [draft]);

  return <Outlet context={context} />;
};

export default UploadLayout;
