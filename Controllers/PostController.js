const { default: mongoose } = require("mongoose");
const FollowingModel = require("../Models/FollowingModel");
const Post = require("../Models/PostModel");
const PostModel = require("../Models/PostModel");

module.exports.createPost = async (req, res) => {
    const userId = req.user._id;
    const {title, imageUrl} = req.body
    const newPost = new Post({
        userId,
        title,
        imageUrl
    })
    try {
      const savedPost = await newPost.save();
      res.status(200).json(savedPost);
    } catch (err) {
      res.status(500).json(err);
    }
  }

module.exports.viewUserPost = async (req, res) => {
    const {id} = req.params
    try {
      const post = await Post.findById(id);
      res.status(200).json(post);
    } catch (err) {
      res.status(500).json(err);
    }
}


module.exports.viewAllPostsForUser = async (req,res) => {
    const userId = req.user._id
    try{

        const following = await FollowingModel.find({userId : new mongoose.Types.ObjectId(userId)})
        // console.log('following', following)

        let postIds = following.map(follow => follow.following)
        postIds.push(userId)
        // console.log('postIds', postIds)

        let allPosts;
        try {
            // allPosts = await PostModel.find({ userId: { $in: postIds } });
            // console.log("allPosts", allPosts);

            allPosts= await PostModel.aggregate([
                { $match: { userId: { $in: postIds } } },
                {
                    $lookup: {
                        from: 'comments',
                        localField: '_id',
                        foreignField: 'postId', 
                        as: 'comments' 
                    }
                },
                {
                    $unwind: {
                      path: "$comments",
                      preserveNullAndEmptyArrays: true
                    }
                  },
                {
                    $lookup: {
                      from: "replies", 
                      localField: "comments._id", 
                      foreignField: "commentId", 
                      as: "comments.replies" 
                    }
                  },
                  
                  {
                    $group: {
                      _id: "$_id",
                      userId: {$first: "$userId"}, 
                      title: { $first: "$title" }, 
                      imageUrl: { $first: "$imageUrl" },
                      comments: {
                        $push: "$comments"
                      }
                    }
                  },

                {
                    $project: {
                      _id: 1,
                      userId:1,
                      title:1,
                      imageUrl:1,
                      comments:1,
                    }
                }
            ])

            console.log('allPosts', allPosts)


        } catch (error) {
            console.error("Query failed:", error);
        }

        res.status(200).json(allPosts)
    }catch(err){
        console.log('err', err)
        res.status(500).json(err);
    }
}