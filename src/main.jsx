import React, { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./Styles/tailwind.css";
import "./Styles/main.scss";
import App from "./App.jsx";
import { AuthContextProvider } from "./Context/AuthContext.jsx";
import { LibraryProvider } from "./Context/LibraryContext.jsx";
import { ToastProvider } from "./Context/ToastContext.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthContextProvider>
        <LibraryProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </LibraryProvider>
      </AuthContextProvider>
    </BrowserRouter>
  </StrictMode>,
);
