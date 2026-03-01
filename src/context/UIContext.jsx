import { createContext, useContext, useState } from "react";

const UIContext = createContext();

export const UIProvider = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <UIContext.Provider
      value={{
        collapsed,
        toggleSidebar: () => setCollapsed(!collapsed),
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => useContext(UIContext);
