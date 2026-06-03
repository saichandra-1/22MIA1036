import zod from "zod";
import express from "express";
import * as z from "zod"; 

const app = express();


const userschema=z.object({
    name:z.string(),
    age:z.number(),
    height:z.number(),
    
})

let userdata=[{
    name:"",
    age:0,
    height:0
}]

app.use(express.json())

app.post("/api/user/data",async (req:any,res:any) => {
    try{
        const {name,age,height}=req.body;
        const success =userschema.parse({name,age,height})
        if(!success){
            req.json({message:"Missmatch of data"})
            return;
        }

    userdata.push(name,age,height)

    res.status(200).json({message:"save data successful"})
    return;
    }catch(error){
        res.json({message:"following error occured"+error})
    }
})

let nutriinfo=[{
    id:"",
    name:"",
    quantity:0,
    calories:0,
    protine:0,
    carbs:0,
    fat:0,
    date:""
}]


app.post("api/usernutridata",async(req,res)=>{
    try{
        const {name,quantity,calories,protine,carbs,fat}= req.body;

        if(z.success){
            nutriinfo.push(name,quantity,calories,protine,carbs,fat0)
            res.json({message:"done"})
            return
        }
    }catch(error){
        res.json()
    }
})

function avgweight(id:string){
    let weight=0;
    for(let i=0;i<nutriinfo.length;i++){
        if(id===nutriinfo[i].id){
            weight+=nutriinfo[i].weight
        }
    }
    return weight;
}

app.get("api/overallweight/:id",async(req,res)=>{
    try{
        const {id} =req.params.id;
        
    }catch{

    }

})




app.listen(3000)

