const jwt = require('jsonwebtoken')
const dotenv = require('dotenv')
const nodemailer = require('nodemailer')
dotenv.config()
const expDate = 15 * 60
const JWT_accSECRATE = process.env.JWT_accSECRATE
const JWT_refSECRATE = process.env.JWT_refSECRATE
function findFirstName(user) {
  const name = user.name.split(' ')
  const firstName = name[0].toUpperCase()
  return firstName
}

const handleError = (err) => {
  const errors = { name: '', password: '', userName: '', email: '', err: '', title: '', discription: '', status: '', priority: '' }
  if (err.code === 11000) {
    errors.err = 'userName or email alredy exists'
    return errors
  }

  if (err.name === 'CastError') {
    errors.err = 'invalid id'
    return errors
  }

  if (err.message === 'incorect password') errors.password = 'incorect password'
  if (err.message === 'incorrect userName') errors.userName = 'incorect UserName'
  if (err.message.includes('users validation failed') || err.message.includes('task validation failed')) {
    Object.values(err.errors).forEach(({ properties }) => {
      errors[properties.path] = properties.message
    })

  }
  return errors
}

const createToken = (id) => {
  return ({
    accTok: jwt.sign({ id }, JWT_accSECRATE, {
      expiresIn: expDate
    }),
    refTok: jwt.sign({ id }, JWT_refSECRATE, {
      expiresIn: 1 * 24 * 60 * 60
    }),

  })
}
 async function sendMail(email){
  const tsetAccount =await  nodemailer.createTestAccount()  
  const transport = nodemailer.createTransport({
    host:'smtp.ethereal.email',
    port:587,
    auth:{
     user: tsetAccount.user,
     pass: tsetAccount.pass
    }
  })   
   const info = await transport.sendMail({
     from: 'frewold hadgu',
     to: email,
     subject :'Send otp ',
     html : '<h2>YOUR OTP IS 23456</h2>'
   })
   let url = nodemailer.getTestMessageUrl(info)
   return url
     
 }
 
module.exports = {
  findFirstName,
  handleError,
  createToken,
  sendMail
}
