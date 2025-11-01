const CommentModel = require("../Models/CommentModel")
const ReplyModel = require("../Models/ReplyModel")

module.exports.createReply = async (req,res) => {
    const userId = req.user._id
    const {commentId, postId} = req.params
    const {reply} = req.body
    try{
        let replie;
        const comment = await CommentModel.findById(commentId);
        
        if(comment.userId.toString() != userId){
            replie = new ReplyModel({
                postId: postId,
                userId: userId,
                commentId: commentId,
                reply: reply
            })
    
            await replie.save();
            res.status(201).json(replie)
        } else {
            res.status(403).send("You cannot reply to your own post")
        }
        

    }catch (err) {
        console.log('err', err)
        res.status(500).json(err)
    }
}