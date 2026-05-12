import dotenv from "dotenv";
dotenv.config();

import { faker } from '@faker-js/faker';
import mysql from "mysql2";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import methodOverride from "method-override";



const app = express();
app.use(methodOverride("_method"));
app.use(express.urlencoded({extended: true}));

let port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`server is listening on the port ${port}`);
});


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD
});

let getRandomUser = () => {
    return [
        faker.string.uuid(),
        faker.internet.username(),
        faker.internet.email(),
        faker.internet.password(),
    ];
};

let data = [];

for(let i = 1; i <= 100; i++){
    data.push(getRandomUser());
}

console.log(data);


let q = `
INSERT INTO user (id, username, email, password)
VALUES ?
`;

connection.query(q, [data], (err, result) => {
    if(err){
        console.log(err);
    }
    else{
        console.log(result);
    }
});


//home route
app.get("/", (req, res) => {
    let q = `SELECT count(*) FROM user`;

    connection.query(q, (err, result) => {
        if(err){
            console.log(err);
            return res.send("some error in db");
        }

        let count = result[0]["count(*)"]
        res.render("home", {count});
    });
});

//Show route
app.get("/user", (req, res) => {

    let q = `SELECT * FROM user`;
     connection.query(q, (err, users) => {
        if(err){
            console.log(err);
            return res.send("some error in db");
        }
        res.render("showusers", {users})
    });
    
})

//edit route
app.get("/user/:id/edit", (req, res) => {

    let {id} = req.params;
    let q = `SELECT * FROM user WHERE id = '${id}'`;

    connection.query(q, (err, result) => {
        if(err){
            console.log(err);
            return res.send("some error in db");
        }
        let user = result[0];
        res.render("editform", {user})
    });
        
    });

    //update(db) route
    app.patch("/user/:id",(req, res) => {

    let {id} = req.params;
    let {password: formPassword, username: newUserName} = req.body;
    let q = `SELECT * FROM user WHERE id = '${id}'`;

    connection.query(q, (err, result) => {
        if(err){
            console.log(err);
            return res.send("some error in db");
        }
        let user = result[0];
       
        if(formPassword.trim() !== user.password.trim()){
    res.send("WRONG PASSWORD");
}
    else{
    let q2 = `UPDATE user SET username = '${newUserName}' WHERE id = '${id}'`;

    connection.query(q2, (err, result) => {

        if(err){
            console.log(err);
            return res.send("some error in db");
        }

        res.redirect("/user");
    });
}
    });
        
    });


//delete route
    app.get("/user/:id/delete", (req, res) => {

    let {id} = req.params;
    let q = `SELECT * FROM user WHERE id = '${id}'`;

    connection.query(q, (err, result) => {
        if(err){
            console.log(err);
            return res.send("some error in db");
        }
        let user = result[0];
        res.render("delete", {user})
    });
        
    });


    //delete user
    app.delete("/user/:id", (req, res) => {

    let { id } = req.params;

    let { email: formEmail, password: formPassword } = req.body;

    let q = `SELECT * FROM user WHERE id = '${id}'`;

    connection.query(q, (err, result) => {

        if(err){
            console.log(err);
            return res.send("some error in db");
        }

        let user = result[0];

        // check email and password
        if(
            formEmail.trim() !== user.email.trim() ||
            formPassword.trim() !== user.password.trim()
        )
        {
            return res.send("WRONG EMAIL OR PASSWORD");
        }
        else{
        // delete query
        let q2 = `DELETE FROM user WHERE id = '${id}'`;

        connection.query(q2, (err, result) => {

            if(err){
                console.log(err);
                return res.send("some error in db");
            }

            res.redirect("/user");
        });
    }
    });

});

//add user
app.get("/user/add", (req, res) => {
    res.render("add")
})

// actually added
app.post("/user", (req, res) => {

    let { username, email, password } = req.body;

    let id = faker.string.uuid();

    let q = `
    INSERT INTO user (id, username, email, password)
    VALUES (?, ?, ?, ?)
    `;

    connection.query(
        q,
        [id, username, email, password],
        (err, result) => {

            if(err){
                console.log(err);
                return res.send("database error");
            }

            res.redirect("/user");
        }
    );
});
