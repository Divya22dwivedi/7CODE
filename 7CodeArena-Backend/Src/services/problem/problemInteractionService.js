const Problem = require("../../models/problemModel");

const toggleLike = async (req, res) => {

  const userId = req.result._id;
  const problemId = req.params.id;

  const problem = await Problem.findById(problemId);

  const alreadyLiked = problem.likedBy.includes(userId);

  let updated;

  if (alreadyLiked) {

    updated = await Problem.findByIdAndUpdate(
      problemId,
      { $pull: { likedBy: userId } },
      { new: true }
    );

  } else {

    updated = await Problem.findByIdAndUpdate(
      problemId,
      {
        $addToSet: { likedBy: userId },
        $pull: { dislikedBy: userId }
      },
      { new: true }
    );
  }

  return res.json({
    likes: updated.likedBy.length,
    dislikes: updated.dislikedBy.length,
    isLiked: !alreadyLiked,
    isDisliked: false
  });
};

const toggleDislike = async (req, res) => {

  const userId = req.result._id;
  const problemId = req.params.id;

  const problem = await Problem.findById(problemId);

  const alreadyDisliked = problem.dislikedBy.includes(userId);

  let updated;

  if (alreadyDisliked) {

    updated = await Problem.findByIdAndUpdate(
      problemId,
      { $pull: { dislikedBy: userId } },
      { new: true }
    );

  } else {

    updated = await Problem.findByIdAndUpdate(
      problemId,
      {
        $addToSet: { dislikedBy: userId },
        $pull: { likedBy: userId }
      },
      { new: true }
    );
  }

  return res.json({
    likes: updated.likedBy.length,
    dislikes: updated.dislikedBy.length,
    isLiked: false,
    isDisliked: !alreadyDisliked
  });
};

module.exports = {
  toggleLike,
  toggleDislike
};
