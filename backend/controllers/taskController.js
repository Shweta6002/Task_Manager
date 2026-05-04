const { validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');

// Helper: Check project membership
const checkProjectAccess = async (projectId, userId, userRole) => {
  const project = await Project.findById(projectId);
  if (!project) return { error: 'Project not found', status: 404 };
  if (userRole === 'admin') return { project };
  const isOwner = project.owner.toString() === userId.toString();
  const isMember = project.members.some(m => m.user.toString() === userId.toString());
  if (!isOwner && !isMember) return { error: 'Not a member of this project', status: 403 };
  return { project };
};

// @GET /api/tasks?project=id&status=&assignee=
exports.getTasks = async (req, res, next) => {
  try {
    const { project, status, priority, assignee, search } = req.query;
    const filter = {};

    if (project) {
      const access = await checkProjectAccess(project, req.user._id, req.user.role);
      if (access.error) return res.status(access.status).json({ success: false, message: access.error });
      filter.project = project;
    } else {
      // Get all tasks in projects user has access to
      const projects = await Project.find({
        $or: [{ owner: req.user._id }, { 'members.user': req.user._id }]
      }).select('_id');
      const projectIds = projects.map(p => p._id);
      if (req.user.role !== 'admin') filter.project = { $in: projectIds };
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const tasks = await Task.find(filter)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name color')
      .sort('-createdAt');

    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (err) { next(err); }
};

// @POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const access = await checkProjectAccess(req.body.project, req.user._id, req.user.role);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const task = await Task.create({ ...req.body, createdBy: req.user._id });
    await task.populate([
      { path: 'assignee', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email avatar' },
      { path: 'project', select: 'name color' }
    ]);

    res.status(201).json({ success: true, data: task });
  } catch (err) { next(err); }
};

// @GET /api/tasks/:id
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name color owner members')
      .populate('comments.user', 'name email avatar');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    res.json({ success: true, data: task });
  } catch (err) { next(err); }
};

// @PUT /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const access = await checkProjectAccess(task.project._id, req.user._id, req.user.role);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    // Remove comments from update (use separate endpoint)
    delete req.body.comments;
    delete req.body.createdBy;

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name color');

    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
};

// @DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const isCreator = task.createdBy.toString() === req.user._id.toString();
    if (!isCreator && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only task creator or admin can delete' });
    }

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) { next(err); }
};

// @POST /api/tasks/:id/comments
exports.addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Comment text is required' });

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    task.comments.push({ user: req.user._id, text });
    await task.save();
    await task.populate('comments.user', 'name email avatar');

    res.json({ success: true, data: task.comments });
  } catch (err) { next(err); }
};

// @GET /api/tasks/dashboard/stats
exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const projects = await Project.find({
      $or: [{ owner: userId }, { 'members.user': userId }]
    }).select('_id');
    const projectIds = projects.map(p => p._id);

    const now = new Date();
    const allTasks = await Task.find({ project: { $in: projectIds } });
    const myTasks = await Task.find({ project: { $in: projectIds }, assignee: userId })
      .populate('project', 'name color')
      .populate('assignee', 'name email avatar')
      .sort('dueDate')
      .limit(10);

    const overdueTasks = await Task.find({
      project: { $in: projectIds },
      dueDate: { $lt: now },
      status: { $ne: 'done' }
    }).populate('project', 'name color').populate('assignee', 'name email avatar');

    res.json({
      success: true,
      data: {
        stats: {
          totalProjects: projects.length,
          totalTasks: allTasks.length,
          todo: allTasks.filter(t => t.status === 'todo').length,
          inProgress: allTasks.filter(t => t.status === 'in-progress').length,
          review: allTasks.filter(t => t.status === 'review').length,
          done: allTasks.filter(t => t.status === 'done').length,
          overdue: overdueTasks.length
        },
        myTasks,
        overdueTasks
      }
    });
  } catch (err) { next(err); }
};