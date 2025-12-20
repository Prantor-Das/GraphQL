const express = require("express");
const cors = require("cors");
const { createHandler } = require("graphql-http/lib/use/express");
const schema = require("./schema/schema");
const connectDB = require("./config/db");

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB only if not in test environment
if (process.env.NODE_ENV !== 'test') {
  const dotenv = require("dotenv");
  dotenv.config();
  connectDB();
}

app.use(
  "/graphql",
  createHandler({
    schema,
    graphiql: process.env.NODE_ENV === 'development',
  })
);

module.exports = app;