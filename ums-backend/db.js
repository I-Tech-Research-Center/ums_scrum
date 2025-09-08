const { Pool } = require("pg");

const pool = new Pool({
  user: "developer",        // change to your postgres username
  host: "localhost",
  database: "ums",       // change to your database name
  password: "HelloWorld", // change to your postgres password
  port: 5432,
});

module.exports = pool;
