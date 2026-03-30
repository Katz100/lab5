import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({ extended: true }));

//setting up database connection pool
const pool = mysql.createPool({
    host: "bbj31ma8tye2kagi.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "ofrrz451lt9y96o4",
    password: "v71ailar76wlh8dm",
    database: "it7vsj6f4a94t599",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async (req, res) => {
    let sql = `
    SELECT authorId, firstName, lastName
    FROM q_authors
    ORDER BY lastName`;
    const [rows] = await pool.query(sql);
    res.render("index", {"authors": rows});
});

app.get('/searchByKeyword', async (req, res) => {
    let userKeyword = req.query.keyword;
    let sql = `SELECT quote, authorId, firstName, lastName FROM q_quotes NATURAL JOIN q_authors WHERE quote LIKE ?`;
    let sqlParams = [`%${userKeyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes": rows});
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `
    SELECT authorId, firstName, lastName, quote
    FROM q_quotes
    NATURAL JOIN q_authors
    WHERE authorId = ?`;
    let sqlParams = [userAuthorId]
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes": rows});
});

app.get('/searchByCategory', async (req, res) => {
    let category = req.query.category;
    let sql = `
    select authorId, firstName, lastName, quote
    from q_quotes
    natural join q_authors
    where category = ?
    `;
    const [rows] = await pool.query(sql, [category]);
    res.render("results", {"quotes": rows});
})

app.get('/searchByLikes', async (req, res) => {
    let min = req.query.min;
    let max = req.query.max;
    let sql = `
    select authorId, firstName, lastName, quote
    from q_quotes 
    natural join q_authors
    where likes > ? and likes < ?`;
    const [rows] = await pool.query(sql, [min, max]);
    res.render("results", {"quotes": rows});
});

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `
    SELECT *
    FROM q_authors
    WHERE authorId = ?`;

    const [rows] = await pool.query(sql, [authorId])
    res.send(rows);
});

app.get('/api/category/', async (req, res) => {
    let sql = `
    select distinct category from q_quotes order by category;
    `
    const [rows] = await pool.query(sql);
    res.send(rows);
});

app.get("/dbTest", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, () => {
    console.log("Express server running")
})