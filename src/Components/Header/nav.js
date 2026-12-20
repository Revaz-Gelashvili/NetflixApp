import { useNavigate } from "react-router-dom";
import { useAuth, useToast } from "../../Context/contexts";

export const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/wishlist", label: "Wishlist", count: "wishlist" },
  { to: "/watched", label: "Watched", count: "watched" },
];

export function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  return async () => {
    try {
      await logout();
      navigate("/signin");
    } catch (error) {
      console.error("Error logging out:", error);
      toast.show("Could not log out. Try again.", { type: "error" });
    }
  };
}
