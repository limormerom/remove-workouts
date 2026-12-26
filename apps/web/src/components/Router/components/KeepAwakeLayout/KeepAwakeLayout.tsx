import React from "react";
import { Outlet, useLocation } from "react-router";
import { useKeepAwake } from "@/hooks/useKeepAwake";

const HOME_PATH = "/";

const KeepAwakeLayout: React.FC = () => {
  const { pathname } = useLocation();
  useKeepAwake(pathname !== HOME_PATH);

  return <Outlet />;
};

export default KeepAwakeLayout;
