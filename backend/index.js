const express = require('express')
const dotenv = require('dotenv')
const mongoose = require('mongoose')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const app = express()


const userRouter = require("./routes/users.js")
const taskRouter = require('./routes/task.js')


dotenv.config()


const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
]

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())



// routes
app.use('/api/users', userRouter)
app.use('/api/tasks', taskRouter)



const MONGO_URI = process.env.MONGO_URI
const PORT = process.env.PORT || 4000

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Mongo_db connected')
    app.listen(PORT, () => {
      console.log(`server is running on port ${PORT}`)
    })
  })
  .catch((err) => { console.log(err) })
