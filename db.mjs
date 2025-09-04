import * as pg from "pg";
const { Pool } = pg.default;

const connectionPool = new Pool({
    connectionString: "postgresql://postgres:Balaboom1234@localhost:5432/blackend"
});

export default connectionPool;