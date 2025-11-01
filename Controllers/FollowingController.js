const { default: mongoose } = require("mongoose");
const FollowingModel = require("../Models/FollowingModel");
const UserModel = require("../Models/UserModel");

module.exports.follow = async (req, res) => {
    const {id} = req.params
    const userId = req.user._id.toString()
  
    // console.log('id', id)
    // console.log('userId', userId)
  
    if (userId !== id) { // not needed since impossible case
      try {
        
        const following = new FollowingModel({
            userId : userId,
            following: id
        })

        const savedFollowing = await following.save();
        res.status(201).json(savedFollowing)
      } catch (err) {
        res.status(500).json(err);
      }
    } else {
      res.status(403).json("you can't follow yourself"); // not needed since impossible case
    }
  }
  
  
  module.exports.unfollow = async (req, res) => {
    const {id} = req.params
    const userId = req.user._id.toString()
  
    if (userId !== id) {
      try {
        await FollowingModel.findOneAndDelete({
            userId: new mongoose.Types.ObjectId(userId),
            following: new mongoosev.Types.ObjectId(id)
        });

        res.status(200).json("user has been unfollowed");
      } catch (err) {
        res.status(500).json(err);
      }
    } else {
      res.status(403).json("you can't unfollow yourself");
    }
  };