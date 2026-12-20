import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../DataBase/firebase";
import { AuthContext } from "./contexts";

const logout = () => signOut(auth);

export function AuthContextProvider({ children }) {
  // `initializing` stays true until Firebase reports the restored session,
  // so pages do not flash a "please sign in" state for signed-in users.
  const [state, setState] = useState({ user: null, initializing: true });

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) =>
        setState({ user, initializing: false }),
      ),
    [],
  );

  return (
    <AuthContext.Provider value={{ ...state, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
