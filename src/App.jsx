import React, { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Header from "./Components/Header/Header.jsx";
import Footer from "./Components/Footer/Footer.jsx";
import Page from "./Components/Page/Page.jsx";
import ScrollToTop from "./Components/UI/ScrollToTop.jsx";
import CinemaMode from "./Components/Theater/CinemaMode.jsx";
import { PageLoader } from "./Components/UI/UI.jsx";

const MovieDetail = lazy(() => import("./Components/Page/MovieDetail.jsx"));
const SignIn = lazy(() => import("./Components/Page/SignIn.jsx"));
const Wishlist = lazy(() => import("./Components/Page/Wishlist.jsx"));
const Watched = lazy(() => import("./Components/Page/Watched.jsx"));
const NotFound = lazy(() => import("./Components/Page/NotFound.jsx"));

export default function App() {
  return (
    <div className="flex min-h-svh flex-col bg-black text-white">
      <ScrollToTop />
      <CinemaMode />
      <Header />
      <main className="relative flex-1 overflow-x-clip">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Page />} />
            <Route path="/movie/:movieId" element={<MovieDetail />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/watched" element={<Watched />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
