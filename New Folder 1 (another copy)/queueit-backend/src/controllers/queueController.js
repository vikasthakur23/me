import Queue from "../models/Queue.js";

export const createQueue = async (req, res) => {
  const { name } = req.body;
  const queue = await Queue.create({ name });
  res.status(201).json(queue);
};

export const joinQueue = async (req, res) => {
  const queue = await Queue.findById(req.params.id);
  if (!queue) return res.status(404).json({ message: "Queue not found" });

  if (!queue.users.includes(req.user._id)) {
    queue.users.push(req.user._id);
    await queue.save();
  }

  res.json(queue);
};

export const getQueues = async (req, res) => {
  const queues = await Queue.find().populate("users", "name email");
  res.json(queues);
};
