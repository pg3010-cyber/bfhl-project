# BFHL Project

## Setup

This project contains:

- `server/` for the Express.js backend
- `client/` for the single-file vanilla frontend
- root configuration for local setup and Vercel backend deployment

Identity fields are hardcoded in the API response as required by the challenge:

- `user_id`: `pari_gupta_04052003`
- `email_id`: `pg4347@srmist.edu.in`
- `college_roll_number`: `RA2311027010173`

Install backend dependencies from the project root:

```bash
npm run install:server
```

## Running Locally

1. Start the backend server:

```bash
npm start
```

2. The backend runs on `http://localhost:3000`.

3. Open [client/index.html](/C:/Users/parig/Desktop/Bajaj%20Finserv%20cx/bfhl-project/client/index.html) in a browser.

4. If your backend is deployed separately, set the `API_BASE` constant at the top of the frontend script to your hosted backend URL.

Example:

```js
const API_BASE = "https://your-render-backend-url.onrender.com";
```

## API Reference

### `POST /bfhl`

Request body:

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

Validation behavior:

- Missing `data` field returns `400` with `{ "error": "missing data field" }`
- Non-array `data` returns `400` with `{ "error": "data must be an array" }`
- Entries are trimmed before validation
- Only `X->Y` with single uppercase letters is valid
- Self-loops such as `A->A` are invalid
- Duplicate edges are recorded once in `duplicate_edges`
- Multi-parent collisions keep the first parent and silently discard later parent edges

Response shape:

```json
{
  "user_id": "pari_gupta_04052003",
  "email_id": "pg4347@srmist.edu.in",
  "college_roll_number": "RA2311027010173",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "A": {
          "B": {
            "D": {}
          }
        }
      },
      "depth": 3
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

## Logic Overview

- `server/validator.js`
  Validates entries, trims whitespace, rejects malformed values and self-loops, and tracks duplicates.

- `server/treeBuilder.js`
  Builds the adjacency list with first-parent-wins behavior, finds connected components, chooses roots, and assembles the nested tree object.

- `server/cycleDetector.js`
  Uses iterative DFS for cycle detection and iterative DFS for depth calculation.

- `server/summarizer.js`
  Computes `total_trees`, `total_cycles`, and `largest_tree_root` with lexicographic tiebreaking.

- `server/index.js`
  Wires Express, CORS, JSON parsing, request validation, and the `/bfhl` endpoint.

## Features

- Express.js backend with modular pure-function processing logic
- CORS enabled for all origins using the `cors` package
- Vanilla HTML/CSS/JS frontend in a single file
- Dark theme by default with persistent light/dark toggle
- Live client-side validation with invalid-line highlighting
- ASCII hierarchy rendering plus syntax-highlighted JSON view
- Response copy and JSON export actions
- Summary cards, invalid chips, and duplicate chips
- CSS shimmer loading skeletons
- Last 5 request history stored in `localStorage`
- Keyboard submit support with `Ctrl+Enter` / `Cmd+Enter`
- Vercel backend routing configuration in `vercel.json`
