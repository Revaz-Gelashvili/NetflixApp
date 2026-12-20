import { useEffect } from "react";

const SITE = "WishList.TV";

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} — Your movie wishlist`;
  }, [title]);
}
