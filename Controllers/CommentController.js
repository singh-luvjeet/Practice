const CommentModel = require("../Models/CommentModel")

module.exports.createComment = async (req,res) => {
    const userId = req.user._id
    const {postId} = req.params
    const {comment} = req.body
    try{

        const cmt = new CommentModel({
            userId: userId,
            postId: postId,
            comment: comment
        })

        await cmt.save();
        res.status(201).json(cmt)

    }catch (err) {
        console.log('err', err)
        res.status(500).json(err)
    }
}