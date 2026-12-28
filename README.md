# HelloBuddy

## Node backend setup

The backend environment file is `Backend/Node/.env`. It is ignored by Git. For a fresh clone, copy `Backend/Node/.env.example` to `Backend/Node/.env` and set `JWT_SECRET` to a long random value.

1. Make sure MongoDB is running locally, or replace `MONGO_URI` in `Backend/Node/.env` with your MongoDB Atlas connection string.
2. From the project root, start the backend:

   ```powershell
   cd Backend/Node
   npm install
   npm start
   ```

`Backend/Node/.env.example` documents the available settings. Keep real database credentials and JWT secrets in `.env`, not in the example file or Git.
