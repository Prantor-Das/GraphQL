const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { createHandler } = require("graphql-http/lib/use/express");
const schema = require("./schema/schema");
const connectDB = require("./config/db");
const colors = require("colors");

// load env variables
dotenv.config();

const port = process.env.PORT || 5000;

// Connect to database
connectDB();

const app = express();
app.use(express.json());
app.use(cors());

app.use(
  "/graphql",
  createHandler({
    schema,
    graphiql: true, // graphiql : process.env.NODE_ENV === 'development',
  })
);


app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
