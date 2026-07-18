const jwt = require('jsonwebtoken')
const dotenv = require('dotenv')
const userModel = require('../model/users.js')
dotenv.config()

const  JWT_accSECRATE = process.env.JWT_accSECRATE
const JWT_refSECRATE = process.env.JWT_refSECRATE
const expDate = 15 * 60

function setAccessCookie(res, id) {
  const accTok = jwt.sign({ id }, JWT_accSECRATE, {
    expiresIn: expDate
  })

  res.cookie('accTok', accTok, {
    maxAge: expDate * 1000,
    httpOnly: true
  })
}

async function checkAuth(req, res, next) {
  const token = req.cookies && req.cookies.accTok

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_accSECRATE)
      req.user = { id: decoded.id }
      return next()
    } catch (err) {
      if (err.name !== 'TokenExpiredError') {
        return res.status(401).json({ status: false })
      }
    }
  }

  const refreshToken = req.cookies && req.cookies.refTok
  if (!refreshToken) {
    return res.status(401).json({ status: false })
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_refSECRATE)
    const user = await userModel.findById(decoded.id).select('refreshtoken')

    if (!user || user.refreshtoken !== refreshToken) {
      return res.status(401).json({ status: false })
    }

    setAccessCookie(res, decoded.id)
    req.user = { id: decoded.id }
    return next()
  } catch (err) {
    return res.status(401).json({ status: false })
  }
}




module.exports = checkAuth
