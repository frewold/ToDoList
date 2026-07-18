const express = require('express')
const mongoose = require('mongoose')
const taskModel = require('../model/task')
const checkAuth = require('../middleware/Auth')
const { handleError } = require('../utils/util')

const router = express.Router()

router.use(checkAuth)

function isValidTaskId(id) {
  return mongoose.Types.ObjectId.isValid(id)
}

function getTaskPayload(body) {
  const allowedFields = ['title', 'discription', 'priority', 'status', 'date']

  return allowedFields.reduce((payload, field) => {
    if (body[field] !== undefined) {
      payload[field] = body[field]
    }

    return payload
  }, {})
}

router.get('/', async (req, res) => {
  try {
    const tasks = await taskModel
      .find({ userId: req.user.id })
      .sort({ createdAt: -1 })

    res.status(200).json({ status: true, tasks })
  } catch (err) {
    res.status(500).json({ status: false, err: handleError(err) })
  }
})

router.post('/', async (req, res) => {
  try {
    const { title, discription, priority, status, date } = req.body
    const task = await taskModel.create({
      userId: req.user.id,
      title,
      discription,
      priority,
      status,
      date
    })

    res.status(201).json({ status: true, task })
  } catch (err) {
    res.status(400).json({ status: false, err: handleError(err) })
  }
})

router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params

    if (!isValidTaskId(id)) {
      return res.status(400).json({ status: false, err: { err: 'Invalid task id' } })
    }

    const task = await taskModel.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      getTaskPayload(req.body),
      { new: true, runValidators: true }
    )

    if (!task) {
      return res.status(404).json({ status: false, err: { err: 'Task not found' } })
    }

    res.status(200).json({ status: true, task })
  } catch (err) {
    res.status(400).json({ status: false, err: handleError(err) })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params

    if (!isValidTaskId(id)) {
      return res.status(400).json({ status: false, err: { err: 'Invalid task id' } })
    }

    const task = await taskModel.findOneAndDelete({
      _id: id,
      userId: req.user.id
    })

    if (!task) {
      return res.status(404).json({ status: false, err: { err: 'Task not found' } })
    }

    res.status(200).json({ status: true, task })
  } catch (err) {
    res.status(500).json({ status: false, err: handleError(err) })
  }
})

module.exports = router
