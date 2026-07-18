const mongoose = require('mongoose')
const validator = require('validator')
const taskSchema = new mongoose.Schema({
  userId:{
    type: mongoose.Schema.Types.ObjectId,
    ref: "users"
  },
  title: {
    type : String,
    required:[true,'task is required'],
    minLength: [6, 'title must be at list six caracter long'] ,
    maxLength:[25 , 'title must be below 25 characters ']
  },
  discription: {
    type: String,
    required:[true,"discription is required"],
    minLength: [15 , 'discription should be at list 15 character '],
    maxLength: [200 , 'discripthion must be below 200 character']
  },
  img :{
    type:String
  },
  status:{
 type:String,
  enum: ['pending','complited'] ,
  default: 'pending'
  },
  priority:{
    type:String,
    enum: ['heigh','moderate','light'],
    required: [true , 'priority must be filled']
  },
  date:{
    type : Date,
    default: Date.now
   }
},{timestamps: true})


const taskModel = mongoose.model('task',taskSchema)

module.exports = taskModel
