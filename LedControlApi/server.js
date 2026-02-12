const express = require("express");
const cors = require("cors");
const dotenv=require("dotenv");
const db = require("./db");

dotenv.config();
const app=express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

app.get("/led",(req,res)=> {
    db.query("select estado from led_status order by fecha desc limit 1",(err,result)=>{
        if(err){
            return res.status(500).json({error: "error al obtener el estado del led"});
        }
        res.json(result[0]);
    });
});


app.post("/led",(req,res)=>{
    const {estado} =req.body;
    if(estado ===undefined){
        return res.status(400).json({error: "estado no proporcionado"});
    }

    db.query("insert into led_status(estado,fecha) values(?,NOW())",[estado],
        (err,result)=>{
            if(err){
                return res.status(500).json({error: "error al actualizar el estado del led"});
            }
            res.json({message: "estado del led actualizado",estado});
        }
    );
});

app.listen(PORT,()=>{
    console.log(`servidor corriendo en el puerto ${PORT}`);
});