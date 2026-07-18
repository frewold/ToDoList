const express = require('express')
const cookieParser = require('cookie-parser')
const multer = require('multer')
const userModel = require('../model/users.js')
const router = express.Router()
const cloudinary = require('cloudinary').v2
const checkAuth = require('../middleware/Auth.js')
const mongoose = require('mongoose')
const { findFirstName, handleError, createToken,sendMail } = require('../utils/util.js')
router.use(cookieParser())
const now = require('../utils/day.js')
const expDate = 15 * 60

cloudinary.config({
cloud_name:'dfcvwnia3',
api_key: "219979491712353",
api_secret: '4NF69q6cZ1wnDoOm9Hdh_C2RXxw'
})

const storage = multer.memoryStorage()
const upload = multer({storage})
router.get('/check', checkAuth, async (req, res) => {
  try{
  const { id } = req.user
  const user = await userModel.findById(id)
  if (!user) {
    return res.status(404).json({ status: false })
  }
  const firstName = findFirstName(user)
  const toDay = now()
  res.status(200).json({
    status: true,
    name: firstName,
    id: id,
    img:user.img,
    email:user.email,
    date : toDay
  })
}
catch(err){
 console.log(err)
}
})

router.post('/logout', async (req, res) => {
  try {
    const { id } = req.body

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid id" })
  }
    const user = await userModel.findByIdAndUpdate(
      id,
    { refreshtoken: null },
    { returnDocument: 'after' }
    )
    res.clearCookie('accTok')
    res.clearCookie('refTok')
    res.status(200).json({ data: 'logout succsess' })
  } catch (err) {
    console.log(err)

  }
})

router.post('/register', upload.single('image'), async (req, res) => {
  try {
  const { name, password, email, userName } = req.body
    let profile
    if(req.file){
      try {
        profile = await cloudinary.uploader.upload(
          `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
        )
      } catch (err) {
        console.log(err)
      }
  }
    const user = await userModel.create({
      name,
      password,
      email,
      userName,
      img: profile && profile.secure_url 
    })
    try {
      const info = await sendMail(user.email)
      console.log(info)
    } catch (err) {
      console.log(err)
    }

    const token = createToken(user._id)
    const refTok = token.refTok
    const acTok = token.accTok

    res.cookie('accTok', acTok, {
      maxAge: expDate * 1000,
      httpOnly: true
    })

    res.cookie('refTok', refTok, {
      maxAge: 1 * 24 * 60 * 60 * 1000,
      httpOnly: true
    })
   const rf = await userModel.updateOne(
      { _id: user._id },
      { $set: { refreshtoken: refTok } })

    res.status(201).json({ status: true, user: user })
  }
  catch (err) {
    console.log(err)
    const errors = handleError(err)
    res.status(401).json({ err: errors })
  }
})



router.post('/login', async (req, res) => {
  try {
    const { userName, password } = req.body
    const user = await userModel.login(userName, password)
    const token = createToken(user._id)
    const refTok = token.refTok
    const acTok = token.accTok

    res.cookie('accTok', acTok, {
      maxAge: expDate * 1000,
      httpOnly: true
    })

    res.cookie('refTok', refTok, {
      maxAge: 1 * 24 * 60 * 60 * 1000,
      httpOnly: true
    })
   const rf = await userModel.findByIdAndUpdate(
     user.id,
    {refreshtoken : refTok},
    {returnDocument :'after'})
    res.status(200).json({ status: true })
  }
  catch (err) {
    const errors = handleError(err)
    res.status(401).json({ status: false, err: errors })
  }
})


module.exports = router
