const mongoose = require ("mongoose");
const todoSchema = new mongoose.Schema({
title : { type : String , required : true },
completed : { type : Boolean , default : false },
status: { type: String, enum: ["todo", "in_progress", "completed"], default: "todo" },
userId : {type : mongoose.Schema. Types . ObjectId , ref: "User"}
});
module . exports = mongoose. model("Todo" , todoSchema );
