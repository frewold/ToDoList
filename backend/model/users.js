const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const validator = require('validator')
const userSchama = new mongoose.Schema({
  name: {
    type: String,
    minLength: [3,'name must be atlist 3 characters long'],
    required: [true, 'name  should not be empty'],
    match: [/^[A-Za-z\s]+$/, 'Name can only contain characters and spaces.']
  },
  userName: {
    type: String,
    required: [true, 'userName should not be empty'],
    unique: true,

  },
  password: {
    type: String,
    required: [true, 'password should not be empty'],
    validate: [validator.isStrongPassword, 'please use strong password']
  },
  refreshtoken: {
    type: String,
    default : null
  },
  email: {
    type: String,
    required: [true, 'email should not be empty'],
    unique: true,
    validate: [validator.isEmail, 'please fill valid email address']
  },
   img:{
    type: String,
    default :'https://res.cloudinary.com/dfcvwnia3/image/upload/v1773906446/ryaodu6oawgssiiizt1t.png'
   }
}, { timestamps: true })


userSchama.pre('save', async function (next) {

  if (!this.isModified('password')) return next()

  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)

})

userSchama.statics.login = async function (userName, password) {
  const user = await this.findOne({userName})
  if (user) {
    const pass = await bcrypt.compare(password, user.password)
    if (pass) {
      return user
    } else {
      throw Error('incorect password')
    }

  } else {
    throw Error('incorrect userName')
  }

}

const userModel = mongoose.model('users', userSchama)
module.exports = userModel
