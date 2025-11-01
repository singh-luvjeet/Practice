const express = require('express')
const app = express()
const mongoose = require('mongoose')
const authRoute = require('./Routes/AuthRoute')
const postRoute = require('./Routes/PostRoute')
const followingRoute = require('./Routes/FollowingRoute')
const commentRoute = require('./Routes/CommentRoute')
const replyRoute = require('./Routes/ReplyRoute')
const cookieParser = require('cookie-parser')
require("dotenv").config();

const port = 3000

mongoose
  .connect('mongodb://127.0.0.1:27017/practice')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err))

app.use(cookieParser())
app.use(express.json())
app.use(
  express.urlencoded({
    extended: true
  })
)

app.use('/', authRoute)
app.use('/posts', postRoute)
app.use('/following', followingRoute)
app.use('/comment', commentRoute)
app.use('/reply', replyRoute)


app.listen(port, () => {
  console.log(`App listening on port ${port}`)
})