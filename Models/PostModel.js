const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title:{
        type: String,
        required: true,
    },
    imageUrl:{
        type: String,
        required: true,
    },
    comment: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
    }]
})

module.exports = mongoose.model("Post", postSchema);