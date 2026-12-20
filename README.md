# WishList.TV

A movie wishlist built with React 19, Vite, Tailwind CSS 4, Firebase (Auth + Firestore) and the TMDB API.

## Features

- Trending carousel, category tabs (Popular, Now Playing, Top Rated, Upcoming) and paginated "Load more"
- Search kept in the URL (`/?q=...`): shareable, survives reloads, works from any page
- Movie pages with cast, trailer, facts and recommendations
- Wishlist and Watched lists synced to Firestore, with sorting and filtering
- Email/password auth with "remember me" and password reset
- Responsive layout for phones, tablets and desktops; touch-friendly controls

## Development

```bash
npm install
npm run dev
```

Optional: put your own TMDB key in `.env.local` as `VITE_TMDB_API_KEY=...`.

## Data model

`users/{uid}` in Firestore:

```js
{
  wishlist: [{ id, title, poster, backdrop, release_date, vote_average, addedAt }],
  watched:  [{ id, title, poster, backdrop, release_date, vote_average, watchedAt }]
}
```

Entries are matched by `id`; writes run in a transaction so the same movie is never stored twice.
